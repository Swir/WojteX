<?php
namespace App\Http\Controllers;
use App\Services\ForumService as Forum;
use App\Services\AttachmentInsertQuery;
use App\Services\ThreadSearchQuery;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class AttachmentController extends Controller
{
    public function forThread(Request $request, int $id)
    {
        $bySize = in_array($request->input('sort'), ['largest', 'smallest'], true);
        $data = $request->validate([
            'q' => 'nullable|string|max:150',
            'author' => 'nullable|string|min:2|max:50',
            'kind' => 'nullable|string|in:images,other,pdf,text,zip',
            'sort' => 'nullable|string|in:recent,oldest,largest,smallest',
            'before' => 'nullable|required_with:before_size|integer|min:1',
            'before_size' => [
                'nullable', 'integer', 'min:0',
                Rule::requiredIf($bySize && $request->filled('before')),
                Rule::prohibitedIf(!$bySize),
            ],
        ]);
        $visible = Forum::visibleThreads($request->user())->where('t.id', $id);
        abort_unless($visible->exists(), 404, __('server.thread_unavailable'));

        $ascending = in_array($data['sort'] ?? null, ['oldest', 'smallest'], true);
        $direction = $ascending ? 'asc' : 'desc';
        $afterCursor = $ascending ? '>' : '<';
        $query = DB::table('attachments')->join('posts', 'posts.id', '=', 'attachments.post_id')
            ->leftJoin('users as post_author', 'post_author.id', '=', 'posts.user_id')
            ->whereIn('posts.thread_id', $visible->select('t.id'));
        if (ThreadSearchQuery::shouldSearch($data['q'] ?? null)) {
            ThreadSearchQuery::applyAttachmentName($query, $data['q']);
        }
        if (ThreadSearchQuery::shouldSearch($data['author'] ?? null)) {
            ThreadSearchQuery::applyPostAuthor($query, $data['author']);
        }
        match ($data['kind'] ?? null) {
            'images' => $query->whereIn('attachments.mime', Forum::PREVIEWABLE_ATTACHMENT_MIMES),
            'other' => $query->whereNotIn('attachments.mime', Forum::PREVIEWABLE_ATTACHMENT_MIMES),
            'pdf' => $query->where('attachments.mime', 'application/pdf'),
            'text' => $query->where('attachments.mime', 'text/plain'),
            'zip' => $query->whereIn('attachments.mime', ['application/zip', 'application/x-zip-compressed', 'application/x-zip']),
            default => null,
        };
        if ($bySize) {
            $query->orderBy('attachments.size', $direction);
            if (isset($data['before'])) {
                $query->where(static fn ($after) => $after
                    ->where('attachments.size', $afterCursor, $data['before_size'])
                    ->orWhere(static fn ($sameSize) => $sameSize->where('attachments.size', $data['before_size'])
                        ->where('attachments.id', $afterCursor, $data['before'])));
            }
        } elseif (isset($data['before'])) {
            $query->where('attachments.id', $afterCursor, $data['before']);
        }

        $pageSize = 12;
        $rows = $query->orderBy('attachments.id', $direction)->limit($pageSize + 1)
            ->get([
                'attachments.id', 'attachments.post_id', 'attachments.name', 'attachments.mime', 'attachments.size',
                'attachments.created_at as uploaded_at', 'post_author.name as author',
            ]);
        $page = $rows->take($pageSize);
        $last = $rows->count() > $pageSize ? $page->last() : null;

        $result = [
            'data' => $page->map(static fn ($file) => [
                'id' => (int) $file->id,
                'post_id' => (int) $file->post_id,
                'name' => $file->name,
                'size' => (int) $file->size,
                'author' => $file->author,
                'uploaded_at' => $file->uploaded_at,
                'previewable' => Forum::canPreviewAttachment($file->mime),
            ])->values(),
            'next_before' => $last ? (int) $last->id : null,
        ];
        if ($bySize) $result['next_before_size'] = $last ? (int) $last->size : null;

        return response()->json($result)->header('Cache-Control', 'private, no-store');
    }

    public function upload(Request $request,int $id) {
        $p=DB::table('posts')->find($id)??abort(404);$t=Forum::thread($p->thread_id,$request->user());
        abort_unless(Forum::canReplyCategory(DB::table('categories')->find($t->category_id), $request->user()), 403, __('server.category_post_forbidden'));
        abort_unless($p->user_id===$request->user()->id||Forum::isModerator($request->user()),403);
        abort_if($t->is_locked&&!Forum::isModerator($request->user()),403);
        $data = $request->validate([
            'file' => 'required|file|max:5120|mimes:jpg,jpeg,png,gif,webp,pdf,txt,zip',
            'upload_key' => 'sometimes|required|string|regex:/\A[a-f0-9]{32}\z/',
        ]);
        $key = $data['upload_key'] ?? null;
        $actorId = (int) $request->user()->id;
        $existing = $key === null ? null : DB::table('attachments')
            ->where(['upload_key' => $key, 'post_id' => $id, 'user_id' => $actorId]);
        if ($attachment = $existing?->first(['id', 'name'])) {
            return $this->uploaded($attachment->id, $attachment->name, 200);
        }
        abort_if(DB::table('attachments')->where('post_id',$id)->count()>=5,422,__('server.attachment_limit'));
        $file=$request->file('file');$ext=strtolower($file->getClientOriginalExtension());
        abort_unless(in_array($ext,['jpg','jpeg','png','gif','webp','pdf','txt','zip'],true),422,__('server.attachment_type'));
        $name=mb_substr(preg_replace('/[\x00-\x1F\x7F]/u','',basename($file->getClientOriginalName())),0,180);
        $path=$file->storeAs('attachments',Str::uuid().'.'.$ext,'local');
        abort_unless(is_string($path) && $path!=='',500);
        try {
            // Serialize uploads for this post where the database supports row
            // locks; then re-evaluate current ban, staff role, thread lock,
            // ownership and attachment limit in the INSERT itself. The file
            // staged on disk is removed on ANY rejected/failed DB operation.
            $result=DB::transaction(function()use($id,$p,$actorId,$path,$name,$file,$existing,$key){
                $post=DB::table('posts')->where('id',$id)->lockForUpdate()->first();
                abort_unless($post && (int)$post->thread_id===(int)$p->thread_id,404);
                // The client can retry a file after losing the original response.
                // Locking the lookup also sees concurrent commits in MySQL.
                if ($attachment = $existing?->lockForUpdate()->first(['id', 'name'])) {
                    return [$attachment->id, $attachment->name, false];
                }
                $time=now()->toDateTimeString();
                $eligible=AttachmentInsertQuery::eligible(
                    $id,(int)$p->thread_id,$actorId,$path,$name,
                    $file->getMimeType()??'application/octet-stream',(int)$file->getSize(),$time
                );
                $columns = ['post_id','user_id','path','name','mime','size','created_at','updated_at'];
                if ($key !== null) {
                    $columns[] = 'upload_key';
                    $eligible->selectRaw('? AS upload_key', [$key]);
                }
                $inserted=DB::table('attachments')->insertUsing($columns, $eligible);
                abort_unless($inserted===1,403,__('server.category_post_forbidden'));
                return [(int)DB::connection()->getPdo()->lastInsertId(), $name, true];
            });
        } catch(\Throwable $e) {
            Storage::disk('local')->delete($path);
            throw $e;
        }
        [$aid, $uploadedName, $created] = $result;
        if (!$created) Storage::disk('local')->delete($path);
        return $this->uploaded($aid, $uploadedName, $created ? 201 : 200);
    }

    private function uploaded(int $id, string $name, int $status)
    {
        return response()->json(['id' => $id, 'name' => $name, 'url' => '/attachments/'.$id], $status);
    }
    public function download(Request $request,int $id) {
        $a = $this->readableAttachment($request, $id);
        return Storage::disk('local')->download($a->path,$a->name,['Content-Type'=>'application/octet-stream','X-Content-Type-Options'=>'nosniff','Cache-Control'=>'private, no-store']);
    }

    public function preview(Request $request, int $id)
    {
        $a = $this->readableAttachment($request, $id);
        abort_unless(Forum::canPreviewAttachment($a->mime), 404, __('server.attachment_unavailable'));
        $storage = Storage::disk('local');
        $mime = (new \finfo(FILEINFO_MIME_TYPE))->file($storage->path($a->path));
        abort_unless($mime === $a->mime, 404, __('server.attachment_unavailable'));

        return $storage->response($a->path, null, [
            'Content-Type' => $a->mime,
            'X-Content-Type-Options' => 'nosniff',
            'Cache-Control' => 'private, no-store',
        ], 'inline');
    }

    private function readableAttachment(Request $request, int $id): object
    {
        $a=DB::table('attachments')->find($id)??abort(404);$p=DB::table('posts')->find($a->post_id)??abort(404);
        Forum::thread($p->thread_id,$request->user());
        abort_unless(Storage::disk('local')->exists($a->path),404,__('server.attachment_unavailable'));

        return $a;
    }
}
