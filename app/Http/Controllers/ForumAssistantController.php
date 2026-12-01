<?php

namespace App\Http\Controllers;

use App\Services\AdminAccess;
use App\Services\ForumAssistant;
use App\Services\ForumService;
use App\Services\ThreadSearchQuery;
use Carbon\CarbonImmutable;
use Illuminate\Database\Query\Builder;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;

final class ForumAssistantController extends Controller
{
    private const SAMPLE_CHARACTERS = 720;
    private const CATEGORY_RULE = 'nullable|integer|min:1';
    private const QUEUE_SIZE = 8;

    public function index(Request $request, ForumAssistant $assistant)
    {
        $data = $request->validate([
            'topic' => 'nullable|required_with:post|integer|min:1',
            'post' => 'nullable|integer|min:1',
            'category_id' => self::CATEGORY_RULE,
        ]);
        $categoryId = isset($data['category_id']) ? (int) $data['category_id'] : null;
        $publicIds = ForumService::visibleCategoryIds(null);
        $topics = $this->publicTopics($categoryId, $publicIds);
        $snapshot = $this->snapshot($topics);
        $selected = isset($data['topic']) ? (clone $topics)->where('t.id', $data['topic'])->first() : null;
        $selectedPost = $selected && isset($data['post'])
            ? DB::table('posts')->where('thread_id', $selected->id)->where('id', $data['post'])->value('id') : null;
        $categories = DB::table('categories')->whereIn('id', $publicIds)->orderBy('sort_order')->orderBy('id')
            ->get(['id', 'name', 'parent_id'])->map(static fn ($category) => [
                'id' => (int) $category->id, 'name' => $category->name,
                'parent_id' => $category->parent_id === null ? null : (int) $category->parent_id,
            ]);

        return response()->json([
            'model' => $assistant->model(),
            'categories' => $categories,
            'metrics' => $snapshot['metrics'],
            'unanswered' => $snapshot['unanswered'],
            'next_unanswered' => $snapshot['next_unanswered'],
            'recent' => $this->recentTopics($topics),
            'selected' => $selected ? $this->threadData($selected) : null,
            'selected_post_id' => $selectedPost === null ? null : (int) $selectedPost,
        ])->header('Cache-Control', 'private, no-store');
    }

    public function moreUnanswered(Request $request)
    {
        $data = $request->validate([
            'category_id' => self::CATEGORY_RULE,
            'after_id' => 'required|integer|min:1',
            'after_at' => 'nullable|date_format:Y-m-d H:i:s,Y-m-d H:i:s.u,Y-m-d',
        ]);
        $categoryId = isset($data['category_id']) ? (int) $data['category_id'] : null;
        $topics = $this->unansweredTopics($this->publicTopics($categoryId));
        $afterAt = $data['after_at'] ?? null;
        // Compare the supplied boundary even if that discussion disappeared or got a reply.
        $topics->where(static function (Builder $later) use ($afterAt, $data): void {
            if ($afterAt === null) $later->whereNotNull('t.created_at');
            else $later->where('t.created_at', '>', $afterAt);
            $later->orWhere(static fn (Builder $sameTime) => $sameTime
                ->where('t.created_at', $afterAt)->where('t.id', '>', $data['after_id']));
        });

        return response()->json($this->unansweredPage($topics))->header('Cache-Control', 'private, no-store');
    }

    public function briefing(Request $request, ForumAssistant $assistant)
    {
        $actor = (int) $request->user()->id;
        [$model, $categoryId, $category, $snapshot] = AdminAccess::whileAuthorized($actor, function () use ($request, $assistant): array {
            $data = $request->validate(['category_id' => self::CATEGORY_RULE]);
            $categoryId = isset($data['category_id']) ? (int) $data['category_id'] : null;
            $topics = $this->publicTopics($categoryId);

            return [$this->requiredModel($assistant), $categoryId, $this->categoryName($categoryId), $this->snapshot($topics)];
        });
        $topics = array_column($snapshot['unanswered'], null, 'id');
        $briefing = $this->runInference(fn () => $assistant->briefing(
            $model, $snapshot['metrics'], $snapshot['unanswered'], app()->getLocale(), $category
        ));

        return AdminAccess::whileAuthorized($actor, function () use ($categoryId, $topics, $snapshot, $briefing) {
            $current = $this->publicTopics($categoryId);
            if ($topics && $this->unansweredTopics($current)->whereIn('t.id', array_keys($topics))->count() !== count($topics)) {
                abort(response()->json(['message' => __('server.assistant_briefing_stale')], 409));
            }

            return response()->json([
                'metrics' => $snapshot['metrics'],
                'briefing' => [
                    'summary' => $briefing['summary'],
                    'priorities' => array_map(static fn (array $priority) => $priority + [
                        'title' => $topics[$priority['topic_id']]['title'],
                    ], $briefing['priorities']),
                ],
            ])->header('Cache-Control', 'private, no-store');
        });
    }

    public function searchTopics(Request $request)
    {
        $data = $request->validate([
            'q' => 'required_without:topic_id|nullable|string|min:2|max:150',
            'topic_id' => 'nullable|integer|min:1|prohibits:q',
            'category_id' => self::CATEGORY_RULE,
        ]);
        $categoryId = isset($data['category_id']) ? (int) $data['category_id'] : null;
        $topics = $this->publicTopics($categoryId);
        if (isset($data['topic_id'])) $topics->where('t.id', $data['topic_id']);
        else ThreadSearchQuery::applyTitle($topics, $data['q']);

        $matches = $topics->orderByDesc('t.updated_at')->orderByDesc('t.id')->limit(12)
            ->select('t.id', 't.title', 'category.name as category')->get();

        return response()->json(['data' => $matches->map(static fn ($topic) => [
            'id' => (int) $topic->id, 'title' => $topic->title, 'category' => $topic->category,
        ])])->header('Cache-Control', 'private, no-store');
    }

    public function ask(Request $request, ForumAssistant $assistant)
    {
        $actor = (int) $request->user()->id;
        [$model, $question, $categoryId, $category, $snapshot, $recent] = AdminAccess::whileAuthorized($actor, function () use ($assistant, $request): array {
            $data = $request->validate(['question' => 'required|string|max:500', 'category_id' => self::CATEGORY_RULE]);
            $categoryId = isset($data['category_id']) ? (int) $data['category_id'] : null;
            $topics = $this->publicTopics($categoryId);

            return [
                $this->requiredModel($assistant), $data['question'], $categoryId, $this->categoryName($categoryId),
                $this->snapshot($topics), $this->recentTopics($topics),
            ];
        });
        $topics = array_column([...$snapshot['unanswered'], ...$recent], null, 'id');
        $answer = $this->runInference(fn () => $assistant->answer(
            $model, $question, $snapshot['metrics'], $snapshot['unanswered'], $recent, app()->getLocale(), $category
        ));

        return AdminAccess::whileAuthorized($actor, function () use ($categoryId, $topics, $answer) {
            $current = $this->publicTopics($categoryId);
            if ($topics) {
                $currentById = $current->whereIn('t.id', array_keys($topics))->get()->keyBy('id');
                foreach ($topics as $id => $topic) {
                    if (!$currentById->has($id) || $this->threadData($currentById->get($id)) !== $topic) {
                        abort(response()->json(['message' => __('server.assistant_answer_stale')], 409));
                    }
                }
            }

            return response()->json([
                'answer' => $answer['answer'],
                'sources' => array_map(static fn (int $id) => ['id' => $id, 'title' => $topics[$id]['title']], $answer['topic_ids']),
            ])->header('Cache-Control', 'private, no-store');
        });
    }

    public function review(Request $request, ForumAssistant $assistant, int $id)
    {
        $actor = (int) $request->user()->id;
        [$thread, $sample, $total, $model, $focusedPost, $includeDraft] = AdminAccess::whileAuthorized($actor, function () use ($assistant, $request, $id): array {
            $thread = $this->threadData($this->publicTopic($id));
            $data = $request->validate(['post_id' => 'nullable|integer|min:1', 'include_draft' => 'sometimes|boolean']);
            $focusedPost = isset($data['post_id']) ? (int) $data['post_id'] : null;
            $model = $this->requiredModel($assistant);

            $posts = DB::table('posts')->where('thread_id', $id);
            $total = $posts->count();
            $first = (clone $posts)->orderBy('id')->first(['id', 'body']);
            abort_unless($first, 404, __('server.thread_unavailable'));
            $latest = (clone $posts)->where('id', '>', $first->id)->orderByDesc('id')->limit(5)->get(['id', 'body']);
            if ($focusedPost !== null && $focusedPost !== (int) $first->id && !$latest->contains('id', $focusedPost)) {
                $linked = $posts->where('id', $focusedPost)->first(['id', 'body']);
                abort_unless($linked, 404, __('server.assistant_post_unavailable'));
                $latest->pop();
                $latest->push($linked);
            }
            $sample = $latest->sortBy('id')->prepend($first)->map(static fn ($post) => [
                'id' => (int) $post->id, 'excerpt' => mb_substr($post->body, 0, self::SAMPLE_CHARACTERS),
            ])->values();

            return [$thread, $sample->all(), $total, $model, $focusedPost, (bool) ($data['include_draft'] ?? true)];
        });

        $focusedPosition = $focusedPost === null ? null : array_search($focusedPost, array_column($sample, 'id'), true) + 1;
        $review = $this->runInference(
            fn () => $assistant->review($model, $thread, array_column($sample, 'excerpt'), $total, app()->getLocale(), $focusedPosition, $includeDraft)
        );

        $current = AdminAccess::whileAuthorized($actor, function () use ($id, $sample) {
            $thread = $this->threadData($this->publicTopic($id));
            $bodies = DB::table('posts')->where('thread_id', $id)->whereIn('id', array_column($sample, 'id'))->pluck('body', 'id');
            foreach ($sample as $source) {
                $body = $bodies->get($source['id']);
                if ($body === null || mb_substr($body, 0, self::SAMPLE_CHARACTERS) !== $source['excerpt']) {
                    abort(response()->json(['message' => __('server.assistant_review_stale')], 409));
                }
            }
            return $thread;
        });
        if (($review['action'] === 'pin' && $current['is_pinned']) || ($review['action'] === 'lock' && $current['is_locked'])) {
            $review['action'] = 'none';
            $review['reason'] = __('server.assistant_already_done');
        }

        return response()->json([
            'thread' => $current, 'review' => $review, 'sampled_posts' => count($sample), 'total_posts' => $total,
            'sources' => $sample,
            'focused_post_id' => $focusedPost,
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

    private function publicTopics(?int $categoryId, ?array $publicIds = null): Builder
    {
        $publicIds ??= ForumService::visibleCategoryIds(null);
        abort_unless($categoryId === null || in_array($categoryId, $publicIds, true), 404, __('server.assistant_category_unavailable'));

        return DB::table('threads as t')->whereIn('t.category_id', $categoryId === null ? $publicIds : [$categoryId])
            ->join('categories as category', 'category.id', '=', 't.category_id')
            ->select('t.id', 't.title', 't.is_locked', 't.is_pinned', 't.created_at', 't.updated_at', 'category.name as category');
    }

    private function categoryName(?int $categoryId): ?string
    {
        return $categoryId === null ? null : DB::table('categories')->where('id', $categoryId)->value('name');
    }

    private function snapshot(Builder $topics): array
    {
        $unanswered = $this->unansweredTopics($topics);
        $now = now()->toImmutable();
        [$recentTopics, $previousTopics] = $this->activityCounts(clone $topics, 't.created_at', $now);
        $replies = (clone $topics)->join('posts as reply', 'reply.thread_id', '=', 't.id')
            ->whereExists(static fn (Builder $earlier) => $earlier->selectRaw('1')->from('posts as opening_post')
                ->whereColumn('opening_post.thread_id', 'reply.thread_id')
                ->whereColumn('opening_post.id', '<', 'reply.id'));
        [$recentReplies, $previousReplies] = $this->activityCounts($replies, 'reply.created_at', $now);
        $queue = $this->unansweredPage(clone $unanswered);

        return [
            'metrics' => [
                'new_topics_7d' => $recentTopics,
                'new_topics_previous_7d' => $previousTopics,
                'replies_7d' => $recentReplies,
                'replies_previous_7d' => $previousReplies,
                'open_unanswered' => $unanswered->count(),
            ],
            'unanswered' => $queue['data'],
            'next_unanswered' => $queue['next'],
        ];
    }

    private function unansweredPage(Builder $topics): array
    {
        $rows = $topics->orderByRaw('CASE WHEN t.created_at IS NULL THEN 0 ELSE 1 END')
            ->orderBy('t.created_at')->orderBy('t.id')->limit(self::QUEUE_SIZE + 1)->get();
        $hasMore = $rows->count() > self::QUEUE_SIZE;
        $page = $rows->take(self::QUEUE_SIZE);
        $last = $page->last();

        return [
            'data' => $page->map($this->threadData(...))->all(),
            'next' => $hasMore ? ['id' => (int) $last->id, 'created_at' => $last->created_at] : null,
        ];
    }

    private function activityCounts(Builder $query, string $timestamp, CarbonImmutable $now): array
    {
        $counts = $query->whereBetween($timestamp, [$now->subDays(14), $now])
            ->select([])
            ->selectRaw('COUNT(*) AS total')
            ->selectRaw("COALESCE(SUM(CASE WHEN {$timestamp} >= ? THEN 1 ELSE 0 END), 0) AS recent", [$now->subDays(7)])
            ->first();

        return [(int) $counts->recent, (int) $counts->total - (int) $counts->recent];
    }

    private function unansweredTopics(Builder $topics): Builder
    {
        $posts = DB::table('posts')->selectRaw('1')->whereColumn('posts.thread_id', 't.id');

        return (clone $topics)->where('t.is_locked', false)
            ->whereExists($posts)
            ->whereNotExists((clone $posts)->offset(1)->limit(1));
    }

    private function recentTopics(Builder $topics): array
    {
        return (clone $topics)->orderByDesc('t.updated_at')->orderByDesc('t.id')->limit(8)->get()
            ->map($this->threadData(...))->all();
    }

    private function requiredModel(ForumAssistant $assistant): string
    {
        return $assistant->model()
            ?? abort(response()->json(['message' => __('server.assistant_not_configured')], 503));
    }

    private function runInference(\Closure $generate): array
    {
        // Inference can take seconds. Keep it outside the administrator lock.
        $result = Cache::lock('forum-assistant:review', 100)->get($generate);
        if ($result === false) abort(response()->json(['message' => __('server.assistant_busy')], 429));

        return $result;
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
