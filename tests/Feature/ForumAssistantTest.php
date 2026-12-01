<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\Client\Request as ModelRequest;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Str;
use Tests\TestCase;

class ForumAssistantTest extends TestCase
{
    use RefreshDatabase;

    private const OVERVIEW = '/api/admin/assistant';
    private const MODEL_URL = 'http://127.0.0.1:11434/api/chat';

    protected function setUp(): void
    {
        parent::setUp();
        config(['app.key' => 'base64:'.base64_encode(str_repeat('a', 32)), 'forum_assistant.model' => 'review-test:local']);
        DB::table('settings')->insert(['key' => 'setup_complete', 'value' => 'true']);
        Http::preventStrayRequests();
    }

    public function test_only_administrators_can_list_or_review_and_private_children_are_excluded(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $staff = User::factory()->create(['role' => 'moderator']);
        $open = $this->topic($admin, $this->category('Public'), 'Public discussion');
        $private = $this->category('Private', true);
        $hidden = $this->topic($admin, $this->category('Private child', false, $private), 'Internal roadmap');
        Http::fake();

        $this->getJson(self::OVERVIEW)->assertUnauthorized();
        $this->getJson('/api/threads/'.$open)->assertOk()->assertJsonPath('can_review_with_assistant', false);
        $this->postJson($this->reviewUrl($open))->assertUnauthorized();
        $this->actingAs($staff)->getJson(self::OVERVIEW)->assertForbidden();
        $this->getJson('/api/threads/'.$open)->assertOk()->assertJsonPath('can_review_with_assistant', false);
        $this->postJson($this->reviewUrl($open))->assertForbidden();
        $this->actingAs($admin)->getJson(self::OVERVIEW.'?topic='.$hidden)->assertOk()
            ->assertJsonPath('selected', null)->assertJsonPath('unanswered.0.id', $open)
            ->assertJsonPath('recent.0.id', $open)->assertDontSee('Internal roadmap');
        $this->getJson('/api/threads/'.$open)->assertOk()->assertJsonPath('can_review_with_assistant', true);
        $this->getJson('/api/threads/'.$hidden)->assertOk()->assertJsonPath('can_review_with_assistant', false);
        $this->postJson($this->reviewUrl($hidden))->assertNotFound();
        Http::assertNothingSent();
    }

    public function test_review_samples_first_and_recent_posts_and_requires_manual_moderation(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $topic = $this->topic($admin, $this->category('Help'), 'Useful public guide');
        for ($position = 2; $position <= 8; $position++) $this->postBody($admin, $topic, 'Reply '.$position);
        $this->postBody($admin, $topic, 'Reply 9 '.str_repeat('ł', 800).' Beyond the excerpt.');
        $excerpts = ['Original public post.', 'Reply 5', 'Reply 6', 'Reply 7', 'Reply 8', 'Reply 9 '.str_repeat('ł', 712)];
        $postIds = DB::table('posts')->where('thread_id', $topic)->orderBy('id')->pluck('id')->all();
        $sources = array_map(static fn ($id, $excerpt) => ['id' => $id, 'excerpt' => $excerpt],
            [$postIds[0], ...array_slice($postIds, -5)], $excerpts);
        $sent = ['action' => 'pin', 'summary' => 'A concise overview.', 'reason' => 'A reusable guide.', 'draft' => 'Thanks for writing this guide.'];
        $transactionLevel = DB::transactionLevel();
        Http::fake([self::MODEL_URL => function (ModelRequest $request) use ($sent, $transactionLevel, $excerpts) {
            $this->assertSame($transactionLevel, DB::transactionLevel(), 'Inference must run outside the admin transaction.');
            $body = $request->data();
            $this->assertSame('review-test:local', $body['model']);
            $this->assertFalse($body['stream']);
            $this->assertArrayNotHasKey('tools', $body);
            $this->assertSame(['none', 'pin', 'lock'], $body['format']['properties']['action']['enum']);
            $this->assertContains('draft', $body['format']['required']);
            $context = json_decode($body['messages'][1]['content'], true, 512, JSON_THROW_ON_ERROR);
            $this->assertSame($excerpts, $context['sampled_posts']);
            $this->assertSame(9, $context['total_posts']);
            $this->assertArrayNotHasKey('user_id', $context);

            return Http::response(['done' => true, 'message' => ['content' => json_encode($sent, JSON_THROW_ON_ERROR)]]);
        }]);

        $this->actingAs($admin)->getJson(self::OVERVIEW.'?topic='.$topic)->assertOk()
            ->assertJsonPath('selected.id', $topic)->assertJsonCount(0, 'unanswered');
        $this->postJson($this->reviewUrl($topic))->assertOk()
            ->assertJsonPath('review', $sent)->assertJsonPath('sampled_posts', 6)->assertJsonPath('total_posts', 9)
            ->assertJsonPath('sources', $sources)->assertDontSee('Beyond the excerpt.');
        Http::assertSentCount(1);
        $this->assertDatabaseHas('threads', ['id' => $topic, 'is_pinned' => false, 'is_locked' => false]);
        $this->assertDatabaseMissing('audit_logs', ['action' => 'thread.moderated']);
        $this->patchJson('/api/threads/'.$topic, ['is_pinned' => true])->assertOk();
        $this->assertDatabaseHas('threads', ['id' => $topic, 'is_pinned' => true]);
        $this->assertDatabaseHas('audit_logs', ['action' => 'thread.moderated', 'user_id' => $admin->id]);
    }

    public function test_review_can_skip_the_reply_draft(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $topic = $this->topic($admin, $this->category('Help'), 'Public discussion');
        $review = ['action' => 'pin', 'summary' => 'A concise overview.', 'reason' => 'A reusable guide.'];
        Http::fake([self::MODEL_URL => function (ModelRequest $request) use ($review) {
            $format = $request->data()['format'];
            $this->assertArrayNotHasKey('draft', $format['properties']);
            $this->assertSame(['action', 'summary', 'reason'], $format['required']);

            return Http::response(['done' => true, 'message' => ['content' => json_encode($review, JSON_THROW_ON_ERROR)]]);
        }]);

        $url = $this->reviewUrl($topic);
        $this->actingAs($admin)->postJson($url, ['include_draft' => 'invalid'])->assertUnprocessable();
        Http::assertNothingSent();
        $this->postJson($url, ['include_draft' => false])->assertOk()
            ->assertJsonPath('review', $review + ['draft' => ''])
            ->assertJsonPath('sources.0.excerpt', 'Original public post.');
        Http::assertSentCount(1);
        $this->assertDatabaseHas('threads', ['id' => $topic, 'is_pinned' => false]);
    }

    public function test_invalid_model_outputs_and_revoked_access_fail_closed(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $topic = $this->topic($admin, $this->category('Main'), 'Discussion');
        $this->actingAs($admin);
        $attempt = 0;
        Http::fake([self::MODEL_URL => function () use ($admin, &$attempt) {
            $action = $attempt++ === 0 ? 'delete' : 'lock';
            if ($action === 'lock') DB::table('users')->where('id', $admin->id)->update(['role' => 'moderator']);
            return Http::response(['done' => true, 'message' => [
                'content' => json_encode(['action' => $action, 'summary' => 'Summary.', 'reason' => 'Reason.', 'draft' => '']),
            ]]);
        }]);
        $this->postJson($this->reviewUrl($topic))->assertStatus(502);
        $this->assertDatabaseHas('threads', ['id' => $topic, 'is_locked' => false]);

        $this->postJson($this->reviewUrl($topic))->assertForbidden()->assertJsonMissingPath('review');
        Http::assertSentCount(2);
    }

    public function test_review_keeps_a_linked_older_post_in_the_bounded_sample(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $category = $this->category('Public');
        $topic = $this->topic($admin, $category, 'Long discussion');
        $other = $this->topic($admin, $category, 'Another discussion');
        $unrelated = DB::table('posts')->where('thread_id', $other)->value('id');
        for ($position = 2; $position <= 9; $position++) $this->postBody($admin, $topic, 'Reply '.$position);
        $ids = DB::table('posts')->where('thread_id', $topic)->orderBy('id')->pluck('id')->all();
        Http::fake([self::MODEL_URL => Http::response(['done' => true, 'message' => ['content' => json_encode([
            'action' => 'none', 'summary' => 'Summary.', 'reason' => 'Reason.', 'draft' => '',
        ], JSON_THROW_ON_ERROR)]])]);
        $url = $this->reviewUrl($topic);
        $this->actingAs($admin)->getJson(self::OVERVIEW.'?topic='.$topic.'&post='.$ids[1])->assertOk()
            ->assertJsonPath('selected.id', $topic)->assertJsonPath('selected_post_id', $ids[1])->assertDontSee('Reply 2');
        $this->getJson(self::OVERVIEW.'?topic='.$topic.'&post='.$unrelated)->assertOk()
            ->assertJsonPath('selected.id', $topic)->assertJsonPath('selected_post_id', null);
        $this->actingAs($admin)->postJson($url, ['post_id' => $unrelated])->assertNotFound();
        $this->postJson($url, ['post_id' => 0])->assertUnprocessable();
        Http::assertNothingSent();

        $older = $this->postJson($url, ['post_id' => $ids[1]])->assertOk()
            ->assertJsonPath('focused_post_id', $ids[1])->assertJsonPath('sampled_posts', 6);
        $this->assertSame([$ids[0], $ids[1], ...array_slice($ids, -4)], array_column($older->json('sources'), 'id'));
        $recent = $this->postJson($url, ['post_id' => $ids[8]])->assertOk()
            ->assertJsonPath('focused_post_id', $ids[8])->assertJsonPath('sampled_posts', 6);
        $this->assertSame([$ids[0], ...array_slice($ids, -5)], array_column($recent->json('sources'), 'id'));
        Http::assertSentCount(2);
        $contexts = Http::recorded()->map(static fn (array $pair) =>
            json_decode($pair[0]->data()['messages'][1]['content'], true, 512, JSON_THROW_ON_ERROR));
        $this->assertSame([2, 6], $contexts->pluck('focused_sample_position')->all());
        $this->assertSame('Reply 2', $contexts[0]['sampled_posts'][1]);
    }

    public function test_review_withholds_results_if_a_sampled_post_changes_or_disappears(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $topic = $this->topic($admin, $this->category('Main'), 'Discussion');
        $this->postBody($admin, $topic, 'A recent reply.');
        $source = DB::table('posts')->where('thread_id', $topic)->orderByDesc('id')->value('id');
        Http::fake([self::MODEL_URL => function () use ($source) {
            $post = DB::table('posts')->where('id', $source);
            if ($post->value('body') === 'A recent reply.') {
                $post->update(['body' => 'The source was edited.']);
            } else {
                $post->delete();
            }
            return Http::response(['done' => true, 'message' => [
                'content' => json_encode(['action' => 'none', 'summary' => 'Previous source.', 'reason' => 'Read.', 'draft' => '']),
            ]]);
        }]);
        $this->actingAs($admin);
        for ($attempt = 0; $attempt < 2; $attempt++) {
            $this->postJson($this->reviewUrl($topic))->assertConflict()
                ->assertJsonMissingPath('review')->assertJsonMissingPath('sources');
        }
        Http::assertSentCount(2);
    }

    public function test_overview_works_without_model_and_parallel_inference_is_bounded(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $topic = $this->topic($admin, $this->category('Main'), 'Open topic');
        Http::fake();
        config(['forum_assistant.model' => '']);
        $this->actingAs($admin)->getJson(self::OVERVIEW)->assertOk()
            ->assertJsonPath('model', null)->assertJsonPath('unanswered.0.id', $topic);
        $this->postJson($this->reviewUrl($topic))->assertServiceUnavailable();
        config(['forum_assistant.model' => 'review-test:local']);
        $lock = Cache::lock('forum-assistant:review', 10);
        $this->assertTrue($lock->get());
        try {
            $this->postJson($this->reviewUrl($topic))->assertTooManyRequests();
        } finally {
            $lock->release();
        }
        Http::assertNothingSent();
    }

    public function test_model_check_distinguishes_connectivity_and_model_installation_for_admins(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $moderator = User::factory()->create(['role' => 'moderator']);
        $url = self::OVERVIEW.'/model';
        $tags = 'http://127.0.0.1:11434/api/tags';
        Http::fake([$tags => Http::sequence()
            ->push(['models' => [['name' => 'review-test:latest'], ['name' => 'another:local']]])
            ->push(['models' => [['model' => 'review-test:smaller']]])
            ->push([], 503)]);

        $this->getJson($url)->assertUnauthorized();
        $this->actingAs($moderator)->getJson($url)->assertForbidden();
        Http::assertNothingSent();

        config(['forum_assistant.model' => 'registry.ollama.ai/library/review-test']);
        $this->actingAs($admin)->getJson($url)->assertOk()->assertExactJson(['status' => 'ready']);
        $this->getJson($url)->assertOk()->assertExactJson(['status' => 'missing']);
        $this->getJson($url)->assertOk()->assertExactJson(['status' => 'unreachable']);
        config(['forum_assistant.port' => 65536]);
        $this->getJson($url)->assertOk()->assertExactJson(['status' => 'invalid_port']);
        config(['forum_assistant.model' => '']);
        $this->getJson($url)->assertOk()->assertExactJson(['status' => 'unconfigured']);

        Http::assertSentCount(3);
        foreach (Http::recorded() as [$request]) {
            $this->assertSame($tags, $request->url());
            $this->assertSame('GET', $request->method());
            $this->assertSame('', $request->body());
        }
    }

    public function test_assistant_searches_public_titles_outside_the_review_queues(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $moderator = User::factory()->create(['role' => 'moderator']);
        $public = $this->category('Help');
        $older = $this->topic($admin, $public, 'Archive progress 100%_stable');
        $newer = $this->topic($admin, $public, 'New progress 100%_stable');
        $other = $this->topic($admin, $public, 'Unrelated progress 100AAstable');
        $this->postBody($admin, $other, 'Only the post body contains 100%_stable.');
        $private = $this->category('Internal', true);
        $hidden = $this->topic($admin, $this->category('Internal results', false, $private), 'Internal 100%_stable');
        DB::table('threads')->where('id', $older)->update(['updated_at' => now()->subYears(5)]);
        $this->postBody($admin, $older, 'An old reply.');
        for ($index = 1; $index <= 8; $index++) $this->topic($admin, $public, 'Recent public topic '.$index);
        Http::fake();

        $search = self::OVERVIEW.'/topics?q='.rawurlencode('%_');
        $this->getJson($search)->assertUnauthorized();
        $this->actingAs($moderator)->getJson($search)->assertForbidden();
        $this->actingAs($admin)->getJson(self::OVERVIEW)->assertOk()->assertDontSee('Archive progress');
        $this->getJson($search)->assertOk()->assertExactJson(['data' => [
            ['id' => $newer, 'title' => 'New progress 100%_stable', 'category' => 'Help'],
            ['id' => $older, 'title' => 'Archive progress 100%_stable', 'category' => 'Help'],
        ]]);
        $this->getJson(self::OVERVIEW.'/topics?q=a')->assertUnprocessable();
        $lookup = self::OVERVIEW.'/topics?topic_id=';
        $this->getJson($lookup.$older)->assertOk()->assertExactJson(['data' => [
            ['id' => $older, 'title' => 'Archive progress 100%_stable', 'category' => 'Help'],
        ]]);
        $this->getJson($lookup.$hidden)->assertOk()->assertExactJson(['data' => []]);
        $this->getJson($lookup.'0')->assertUnprocessable()->assertJsonValidationErrors('topic_id');
        $this->getJson($lookup.$older.'&q=Archive')->assertUnprocessable()->assertJsonValidationErrors('topic_id');
        Http::assertNothingSent();
    }

    public function test_briefing_measures_public_activity_and_sends_only_a_bounded_public_queue(): void
    {
        $this->freezeSecond();
        $admin = User::factory()->create(['role' => 'admin']);
        $moderator = User::factory()->create(['role' => 'moderator']);
        $public = $this->category('Public');
        $private = $this->category('Private', true);
        $hiddenChild = $this->topic($admin, $this->category('Private child', false, $private), 'Private discussion');
        $this->postBody($admin, $hiddenChild, 'A non-public reply.');
        $old = $this->topic($admin, $public, 'Long wait');
        DB::table('threads')->where('id', $old)->update(['created_at' => now()->subDays(8)]);
        $locked = $this->topic($admin, $public, 'Closed already');
        DB::table('threads')->where('id', $locked)->update(['is_locked' => true, 'created_at' => now()->subDays(7)]);
        foreach ([
            'Exactly fourteen days old' => now()->subDays(14),
            'Outside both periods' => now()->subDays(14)->subSecond(),
            'Future timestamp' => now()->addSecond(),
        ] as $title => $created) {
            $closed = $this->topic($admin, $public, $title);
            DB::table('threads')->where('id', $closed)->update(['is_locked' => true, 'created_at' => $created]);
        }
        $hidden = $this->topic($admin, $private, 'Last week in private');
        DB::table('threads')->where('id', $hidden)->update(['created_at' => now()->subDays(8)]);
        $answered = $this->topic($admin, $public, 'Answered already');
        $this->postBody($admin, $answered, 'A reply.');
        $empty = $this->topic($admin, $public, 'Imported topic without posts');
        DB::table('threads')->where('id', $empty)->update(['created_at' => now()->subDays(30)]);
        DB::table('posts')->where('thread_id', $empty)->delete();
        $archive = $this->topic($admin, $public, 'Archive discussion');
        DB::table('threads')->where('id', $archive)->update(['created_at' => now()->subDays(30), 'is_locked' => true]);
        foreach ([
            'Exactly seven days old' => now()->subDays(7),
            'Before current period' => now()->subDays(7)->subSecond(),
            'Exactly fourteen days old' => now()->subDays(14),
            'Too old' => now()->subDays(14)->subSecond(),
            'Future reply' => now()->addSecond(),
        ] as $body => $timestamp) {
            $this->postBody($admin, $archive, $body, $timestamp);
        }
        for ($index = 1; $index <= 9; $index++) $this->topic($admin, $public, 'Public question '.$index);

        $metrics = [
            'new_topics_7d' => 11, 'new_topics_previous_7d' => 2,
            'replies_7d' => 2, 'replies_previous_7d' => 2, 'open_unanswered' => 10,
        ];
        $priority = ['topic_id' => $old, 'reason' => 'This topic has waited the longest.'];
        Http::fake([self::MODEL_URL => function (ModelRequest $request) use ($metrics, $priority, $old) {
            $body = $request->data();
            $this->assertArrayNotHasKey('tools', $body);
            $context = json_decode($body['messages'][1]['content'], true, 512, JSON_THROW_ON_ERROR);
            $this->assertSame($metrics, $context['metrics']);
            $this->assertCount(8, $context['oldest_unanswered_topics']);
            $this->assertSame(['id', 'title', 'created_at'], array_keys($context['oldest_unanswered_topics'][0]));
            $this->assertSame($old, $context['oldest_unanswered_topics'][0]['id']);
            $this->assertSame(
                ['Long wait', ...array_map(fn ($index) => 'Public question '.$index, range(1, 7))],
                array_column($context['oldest_unanswered_topics'], 'title')
            );

            return $this->briefingResponse([$priority]);
        }]);

        $url = self::OVERVIEW.'/briefing';
        $this->postJson($url)->assertUnauthorized();
        $this->actingAs($moderator)->postJson($url)->assertForbidden();
        config(['forum_assistant.model' => '']);
        $this->actingAs($admin)->getJson(self::OVERVIEW)->assertOk()
            ->assertJsonPath('model', null)->assertJsonPath('metrics', $metrics)->assertJsonCount(8, 'unanswered');
        $this->postJson($url)->assertServiceUnavailable();
        Http::assertNothingSent();

        config(['forum_assistant.model' => 'review-test:local']);
        $this->postJson($url)->assertOk()->assertExactJson([
            'metrics' => $metrics, 'briefing' => ['summary' => 'Public forum summary', 'priorities' => [
                $priority + ['title' => 'Long wait'],
            ]],
        ]);
        Http::assertSentCount(1);
        $this->assertDatabaseHas('threads', ['id' => $old, 'is_pinned' => false, 'is_locked' => false]);
        $this->assertDatabaseMissing('audit_logs', ['action' => 'thread.moderated']);
    }

    public function test_briefing_rejects_unknown_and_duplicate_topics_and_rechecks_access_and_visibility(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $category = $this->category('Public');
        $topic = $this->topic($admin, $category, 'Open question');
        $priority = ['topic_id' => $topic, 'reason' => 'Worth reviewing.'];
        $sequence = Http::sequence()->pushResponse($this->briefingResponse([['topic_id' => $topic + 1, 'reason' => 'Unknown.']]))
            ->pushResponse($this->briefingResponse([$priority, $priority]));
        Http::fake([self::MODEL_URL => function (ModelRequest $request) use ($sequence, $category, $admin, $priority) {
            if (!$sequence->isEmpty()) return $sequence($request);
            if (DB::table('categories')->where('id', $category)->value('is_private')) {
                DB::table('users')->where('id', $admin->id)->update(['role' => 'moderator']);
                return $this->briefingResponse([]);
            }
            DB::table('categories')->where('id', $category)->update(['is_private' => true]);
            return $this->briefingResponse([$priority]);
        }]);

        $url = self::OVERVIEW.'/briefing';
        $this->actingAs($admin)->postJson($url)->assertStatus(502)->assertJsonMissingPath('briefing');
        $this->postJson($url)->assertStatus(502)->assertJsonMissingPath('briefing');
        $this->postJson($url)->assertConflict()->assertDontSee('Open question')->assertJsonMissingPath('briefing');
        $this->postJson($url)->assertForbidden()->assertJsonMissingPath('briefing');
        Http::assertSentCount(4);
    }

    public function test_briefing_supports_an_empty_public_forum(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        Http::fake([self::MODEL_URL => $this->briefingResponse([])]);

        $this->actingAs($admin)->postJson(self::OVERVIEW.'/briefing')->assertOk()
            ->assertJsonPath('metrics.new_topics_7d', 0)->assertJsonPath('metrics.new_topics_previous_7d', 0)
            ->assertJsonPath('metrics.replies_7d', 0)->assertJsonPath('metrics.replies_previous_7d', 0)
            ->assertJsonPath('metrics.open_unanswered', 0)
            ->assertJsonPath('briefing.priorities', []);
    }

    public function test_administrators_can_ask_about_public_activity_and_get_verified_topic_links(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $moderator = User::factory()->create(['role' => 'moderator']);
        $public = $this->category('Public');
        $private = $this->category('Private', true);
        $this->topic($admin, $this->category('Staff area', false, $private), 'Internal account review');
        $old = $this->topic($admin, $public, 'Waiting for help');
        DB::table('threads')->where('id', $old)->update(['created_at' => now()->subDays(20)]);
        $active = $this->topic($admin, $public, 'Active discussion');
        $this->postBody($admin, $active, 'Post contents are outside the question context.');
        $question = 'Który temat czeka na odpowiedź?';
        $answer = 'Temat „Waiting for help” wciąż czeka na pierwszą odpowiedź.';
        $metrics = [
            'new_topics_7d' => 1, 'new_topics_previous_7d' => 0,
            'replies_7d' => 1, 'replies_previous_7d' => 0, 'open_unanswered' => 1,
        ];
        Http::fake([self::MODEL_URL => function (ModelRequest $request) use ($old, $active, $question, $answer, $metrics) {
            $this->assertArrayNotHasKey('tools', $request->data());
            $context = $request->data()['messages'][1]['content'];
            $this->assertStringNotContainsString('Internal account review', $context);
            $this->assertStringNotContainsString('Post contents', $context);
            $data = json_decode($context, true, 512, JSON_THROW_ON_ERROR);
            $this->assertSame($question, $data['question']);
            $this->assertSame($metrics, $data['metrics']);
            $this->assertSame([$old], array_column($data['oldest_unanswered_topics'], 'id'));
            $this->assertSame([$active, $old], array_column($data['recently_active_topics'], 'id'));
            $this->assertSame(['id', 'title', 'created_at', 'updated_at'], array_keys($data['recently_active_topics'][0]));

            return $this->answerResponse($answer, [$old]);
        }]);

        $url = self::OVERVIEW.'/ask';
        $this->postJson($url, ['question' => $question])->assertUnauthorized();
        $this->actingAs($moderator)->postJson($url, ['question' => $question])->assertForbidden();
        $this->actingAs($admin)->postJson($url, ['question' => str_repeat('a', 501)])->assertUnprocessable();
        $this->postJson($url, ['question' => '  '])->assertUnprocessable();
        config(['forum_assistant.model' => '']);
        $this->postJson($url, ['question' => $question])->assertServiceUnavailable();
        Http::assertNothingSent();

        config(['forum_assistant.model' => 'review-test:local']);
        $this->postJson($url, ['question' => $question])->assertOk()
            ->assertHeader('Cache-Control', 'no-store, private')
            ->assertExactJson(['answer' => $answer, 'sources' => [['id' => $old, 'title' => 'Waiting for help']]]);
        Http::assertSentCount(1);
        $this->assertDatabaseMissing('audit_logs', ['action' => 'thread.moderated']);
    }

    public function test_answers_reject_invalid_sources_and_recheck_visibility_and_role(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $public = $this->category('Public');
        $topic = $this->topic($admin, $public, 'Public topic');
        $reply = 'Here are the topics.';
        $sequence = Http::sequence()
            ->pushResponse($this->answerResponse($reply, [$topic + 1]))
            ->pushResponse($this->answerResponse($reply, [$topic, $topic]))
            ->pushResponse($this->answerResponse($reply, [(string) $topic]));
        Http::fake([self::MODEL_URL => function (ModelRequest $request) use ($sequence, $admin, $public, $reply) {
            if (!$sequence->isEmpty()) return $sequence($request);
            if (DB::table('categories')->where('id', $public)->value('is_private')) {
                DB::table('users')->where('id', $admin->id)->update(['role' => 'moderator']);
            } else {
                DB::table('categories')->where('id', $public)->update(['is_private' => true]);
            }

            return $this->answerResponse($reply, []);
        }]);

        $url = self::OVERVIEW.'/ask';
        $data = ['question' => 'How many topics need help?'];
        $this->actingAs($admin);
        for ($attempt = 0; $attempt < 3; $attempt++) {
            $this->postJson($url, $data)->assertStatus(502)->assertJsonMissingPath('answer');
        }
        $this->postJson($url, $data)->assertConflict()->assertJsonMissingPath('answer')->assertJsonMissingPath('sources');
        $this->postJson($url, $data)->assertForbidden()->assertJsonMissingPath('answer');
        Http::assertSentCount(5);
    }

    public function test_category_filter_scopes_assistant_data_and_rejects_private_categories(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $help = $this->category('Help');
        $subforum = $this->category('Guides', false, $help);
        $private = $this->category('Private', true);
        $hidden = $this->category('Private child', false, $private);
        $topic = $this->topic($admin, $help, 'Help question');
        $elsewhere = $this->topic($admin, $subforum, 'Guide question');
        $this->postBody($admin, $elsewhere, 'An answer in another category.');
        $this->topic($admin, $hidden, 'Confidential question');
        $metrics = [
            'new_topics_7d' => 1, 'new_topics_previous_7d' => 0,
            'replies_7d' => 0, 'replies_previous_7d' => 0, 'open_unanswered' => 1,
        ];
        $attempt = 0;
        Http::fake([self::MODEL_URL => function (ModelRequest $request) use ($help, $topic, $metrics, &$attempt) {
            $context = json_decode($request->data()['messages'][1]['content'], true, 512, JSON_THROW_ON_ERROR);
            $this->assertSame('Help', $context['category']);
            $this->assertSame($metrics, $context['metrics']);
            $this->assertSame([$topic], array_column($context['oldest_unanswered_topics'], 'id'));
            if (++$attempt === 3) DB::table('categories')->where('id', $help)->update(['is_private' => true]);
            if (isset($context['question'])) {
                $this->assertSame([$topic], array_column($context['recently_active_topics'], 'id'));
                return $this->answerResponse('One topic needs a reply.', [$topic]);
            }
            return $this->briefingResponse([['topic_id' => $topic, 'reason' => 'Needs a reply.']]);
        }]);

        $this->actingAs($admin);
        $this->getJson(self::OVERVIEW.'?category_id='.$help.'&topic='.$elsewhere)->assertOk()
            ->assertJsonPath('categories', [
                ['id' => $help, 'name' => 'Help', 'parent_id' => null],
                ['id' => $subforum, 'name' => 'Guides', 'parent_id' => $help],
            ])->assertJsonPath('metrics', $metrics)->assertJsonPath('selected', null)
            ->assertJsonCount(1, 'recent')->assertJsonPath('recent.0.id', $topic)
            ->assertJsonCount(1, 'unanswered')->assertJsonPath('unanswered.0.id', $topic);
        $this->getJson(self::OVERVIEW.'/topics?q=question&category_id='.$help)->assertOk()
            ->assertJsonCount(1, 'data')->assertJsonPath('data.0.id', $topic);
        $this->getJson(self::OVERVIEW.'/topics?topic_id='.$elsewhere.'&category_id='.$help)->assertOk()->assertExactJson(['data' => []]);
        $this->getJson(self::OVERVIEW.'?category_id='.$hidden)->assertNotFound()->assertDontSee('Private child');
        $this->getJson(self::OVERVIEW.'/topics?q=question&category_id='.$hidden)->assertNotFound();
        $this->postJson(self::OVERVIEW.'/briefing', ['category_id' => $hidden])->assertNotFound();
        $this->postJson(self::OVERVIEW.'/ask', ['question' => 'Is anyone waiting?', 'category_id' => $hidden])->assertNotFound();
        Http::assertNothingSent();

        $this->postJson(self::OVERVIEW.'/briefing', ['category_id' => $help])->assertOk()
            ->assertJsonPath('metrics', $metrics)->assertJsonPath('briefing.priorities.0.topic_id', $topic);
        $question = ['question' => 'Is anyone waiting?', 'category_id' => $help];
        $this->postJson(self::OVERVIEW.'/ask', $question)->assertOk()->assertJsonPath('sources.0.id', $topic);
        $this->postJson(self::OVERVIEW.'/ask', $question)->assertNotFound()->assertJsonMissingPath('answer');
        Http::assertSentCount(3);
    }

    public function test_unanswered_queue_pages_remain_scoped_and_continue_after_a_deleted_boundary(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $public = $this->category('Support');
        $other = $this->category('Other');
        $private = $this->category('Private', true);
        $date = '2026-10-24 12:00:00';
        $ids = [];
        foreach (range(0, 16) as $position) {
            $id = $this->topic($admin, $public, 'Question '.$position);
            DB::table('threads')->where('id', $id)->update(['created_at' => $position < 9 ? null : $date]);
            $ids[] = $id;
        }
        $outside = $this->topic($admin, $other, 'Outside the selected category');
        $hidden = $this->topic($admin, $private, 'Internal question');
        DB::table('threads')->whereIn('id', [$outside, $hidden])->update(['created_at' => $date]);
        Http::fake();

        $url = self::OVERVIEW.'/unanswered';
        $this->getJson($url.'?after_id='.$ids[7])->assertUnauthorized();
        $this->actingAs($admin);
        $first = $this->getJson(self::OVERVIEW.'?category_id='.$public)->assertOk()
            ->assertJsonPath('next_unanswered', ['id' => $ids[7], 'created_at' => null])->json('unanswered');
        $this->assertSame(array_slice($ids, 0, 8), array_column($first, 'id'));
        $this->getJson($url.'?category_id='.$private.'&after_id='.$ids[7])->assertNotFound();
        $this->getJson($url.'?after_id='.$ids[7].'&after_at=bad-date')->assertUnprocessable();
        DB::table('threads')->where('id', $ids[7])->delete();
        $second = $this->getJson($url.'?category_id='.$public.'&after_id='.$ids[7])->assertOk()
            ->assertHeaderContains('Cache-Control', 'no-store')
            ->assertJsonPath('next', ['id' => $ids[15], 'created_at' => $date])->json('data');
        $this->assertSame(array_slice($ids, 8, 8), array_column($second, 'id'));

        $this->postBody($admin, $ids[15], 'A reply arrived after loading this page.');
        $third = $this->getJson($url.'?'.http_build_query([
            'category_id' => $public, 'after_id' => $ids[15], 'after_at' => $date,
        ]))->assertOk()->assertJsonPath('next', null)->json('data');
        $this->assertSame([$ids[16]], array_column($third, 'id'));
        Http::assertNothingSent();
    }

    private function answerResponse(string $answer, array $ids): \GuzzleHttp\Promise\PromiseInterface
    {
        return Http::response(['done' => true, 'message' => ['content' => json_encode([
            'answer' => $answer, 'topic_ids' => $ids,
        ], JSON_THROW_ON_ERROR)]]);
    }

    private function briefingResponse(array $priorities): \GuzzleHttp\Promise\PromiseInterface
    {
        return Http::response(['done' => true, 'message' => ['content' => json_encode([
            'summary' => 'Public forum summary', 'priorities' => $priorities,
        ], JSON_THROW_ON_ERROR)]]);
    }

    private function reviewUrl(int $topic): string
    {
        return self::OVERVIEW.'/topics/'.$topic.'/review';
    }

    private function category(string $name, bool $private = false, ?int $parent = null): int
    {
        return DB::table('categories')->insertGetId([
            'name' => $name, 'slug' => Str::slug($name), 'is_private' => $private, 'parent_id' => $parent,
        ]);
    }

    private function topic(User $author, int $category, string $title): int
    {
        $topic = DB::table('threads')->insertGetId([
            'category_id' => $category, 'user_id' => $author->id, 'title' => $title, 'slug' => Str::slug($title),
            'created_at' => now(), 'updated_at' => now(),
        ]);
        $this->postBody($author, $topic, 'Original public post.');
        return $topic;
    }

    private function postBody(User $author, int $topic, string $body, ?\DateTimeInterface $postedAt = null): void
    {
        $postedAt ??= now();
        DB::table('posts')->insert([
            'thread_id' => $topic, 'user_id' => $author->id, 'body' => $body,
            'created_at' => $postedAt, 'updated_at' => $postedAt,
        ]);
    }
}
