<?php

namespace App\Http\Controllers;

use App\Services\AdminAccess;
use App\Services\ForumAssistant;
use App\Services\ForumService;
use App\Services\ThreadSearchQuery;
use Illuminate\Database\Query\Builder;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;

final class ForumAssistantController extends Controller
{
    public function index(Request $request, ForumAssistant $assistant)
    {
        $data = $request->validate(['topic' => 'nullable|integer|min:1']);
        $topics = $this->publicTopics()
            ->select('t.id', 't.title', 't.is_locked', 't.is_pinned', 't.created_at', 't.updated_at', 'category.name as category');
        $unanswered = (clone $topics)->where('t.is_locked', false)
            ->whereRaw('(SELECT COUNT(*) FROM posts WHERE posts.thread_id = t.id) = 1')
            ->orderBy('t.created_at')->orderBy('t.id')->limit(8)->get();
        $recent = (clone $topics)->orderByDesc('t.updated_at')->orderByDesc('t.id')->limit(8)->get();
        $selected = isset($data['topic']) ? $topics->where('t.id', $data['topic'])->first() : null;

        return response()->json([
            'model' => $assistant->model(),
            'unanswered' => $unanswered->map($this->threadData(...)),
            'recent' => $recent->map($this->threadData(...)),
            'selected' => $selected ? $this->threadData($selected) : null,
        ])->header('Cache-Control', 'private, no-store');
    }

    public function searchTopics(Request $request)
    {
        $data = $request->validate(['q' => 'required|string|min:2|max:150']);
        $topics = ThreadSearchQuery::applyTitle($this->publicTopics(), $data['q'])
            ->orderByDesc('t.updated_at')->orderByDesc('t.id')->limit(12)
            ->get(['t.id', 't.title', 'category.name as category']);

        return response()->json(['data' => $topics->map(static fn ($topic) => [
            'id' => (int) $topic->id, 'title' => $topic->title, 'category' => $topic->category,
        ])])->header('Cache-Control', 'private, no-store');
    }

    public function review(Request $request, ForumAssistant $assistant, int $id)
    {
        $actor = (int) $request->user()->id;
        [$thread, $sample, $total, $model] = AdminAccess::whileAuthorized($actor, function () use ($assistant, $id): array {
            $thread = $this->threadData($this->publicTopic($id));
            $model = $assistant->model();
            if ($model === null) abort(response()->json(['message' => __('server.assistant_not_configured')], 503));

            $posts = DB::table('posts')->where('thread_id', $id);
            $total = $posts->count();
            $first = (clone $posts)->orderBy('id')->first(['id', 'body']);
            abort_unless($first, 404, __('server.thread_unavailable'));
            $latest = $posts->where('id', '>', $first->id)->orderByDesc('id')->limit(5)->get(['id', 'body']);
            $sample = $latest->reverse()->prepend($first)->map(static fn ($post) => mb_substr($post->body, 0, 720))->values();

            return [$thread, $sample->all(), $total, $model];
        });

        // Inference can take seconds. Keep it outside the administrator lock.
        $review = Cache::lock('forum-assistant:review', 100)->get(
            fn () => $assistant->review($model, $thread, $sample, $total, app()->getLocale())
        );
        if ($review === false) abort(response()->json(['message' => __('server.assistant_busy')], 429));

        $current = AdminAccess::whileAuthorized($actor, fn () => $this->threadData($this->publicTopic($id)));
        if (($review['action'] === 'pin' && $current['is_pinned']) || ($review['action'] === 'lock' && $current['is_locked'])) {
            $review['action'] = 'none';
            $review['reason'] = __('server.assistant_already_done');
        }

        return response()->json([
            'thread' => $current, 'review' => $review, 'sampled_posts' => count($sample), 'total_posts' => $total,
        ])->header('Cache-Control', 'private, no-store');
    }

    public function checkModel(Request $request, ForumAssistant $assistant)
    {
        $actor = (int) $request->user()->id;
        $model = AdminAccess::whileAuthorized($actor, $assistant->model(...));
        $status = $assistant->checkModel($model);

        return AdminAccess::whileAuthorized($actor, static fn () => response()->json(['status' => $status])
            ->header('Cache-Control', 'private, no-store'));
    }

    private function publicTopic(int $id): object
    {
        return ForumService::visibleThreads(null)->where('t.id', $id)->first()
            ?? abort(404, __('server.thread_unavailable'));
    }

    private function publicTopics(): Builder
    {
        return ForumService::visibleThreads(null)->join('categories as category', 'category.id', '=', 't.category_id');
    }

    private function threadData(object $thread): array
    {
        return [
            'id' => (int) $thread->id, 'title' => $thread->title,
            'is_locked' => (bool) $thread->is_locked, 'is_pinned' => (bool) $thread->is_pinned,
            'created_at' => $thread->created_at, 'updated_at' => $thread->updated_at,
            'category' => $thread->category ?? null,
        ];
    }
}
