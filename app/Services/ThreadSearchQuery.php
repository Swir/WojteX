<?php

namespace App\Services;

use Illuminate\Database\Query\Builder;

/**
 * Literal contains-search for visible forum threads, posts and attachments.
 *
 * SQLite and MySQL both support a single-character LIKE ESCAPE expression.
 * Bind the escaped search term; never interpolate user text in SQL. The
 * caller supplies a query already restricted to viewable category IDs.
 */
final class ThreadSearchQuery
{
    public static function shouldSearch(?string $term): bool
    {
        // PHP empty("0") is true; do not turn a search for zero into a full feed.
        return $term !== null && trim($term) !== '';
    }

    public static function apply(Builder $threads, string $term): Builder
    {
        $pattern = self::containsPattern($term);

        return $threads->where(static fn (Builder $query) => $query
            ->whereRaw("t.title LIKE ? ESCAPE '!'", [$pattern])
            ->orWhereExists(static fn (Builder $posts) => $posts
                ->selectRaw('1')->from('posts')
                ->whereColumn('posts.thread_id', 't.id')
                ->whereRaw("posts.body LIKE ? ESCAPE '!'", [$pattern])
            )
        );
    }

    public static function applyTitle(Builder $threads, string $term): Builder
    {
        return $threads->whereRaw("t.title LIKE ? ESCAPE '!'", [self::containsPattern($term)]);
    }

    public static function orderByTitleMatch(Builder $threads, string $term): Builder
    {
        $literal = self::escapeLikeText($term);

        return $threads->orderByRaw(
            "CASE WHEN t.title LIKE ? ESCAPE '!' THEN 0 WHEN t.title LIKE ? ESCAPE '!' THEN 1 ELSE 2 END",
            [$literal, $literal.'%']
        );
    }

    public static function applyPostBody(Builder $posts, string $term): Builder
    {
        return $posts->whereRaw("posts.body LIKE ? ESCAPE '!'", [self::containsPattern($term)]);
    }

    public static function applyPostAuthor(Builder $posts, string $term): Builder
    {
        return $posts->whereRaw("post_author.name LIKE ? ESCAPE '!'", [self::containsPattern($term)]);
    }

    public static function applyAttachmentName(Builder $attachments, string $term): Builder
    {
        return $attachments->whereRaw("attachments.name LIKE ? ESCAPE '!'", [self::containsPattern($term)]);
    }

    private static function containsPattern(string $term): string
    {
        return '%'.self::escapeLikeText($term).'%';
    }

    private static function escapeLikeText(string $term): string
    {
        // Keep '%' and '_' as actual text; otherwise an innocent search for
        // "100%" unexpectedly enumerates *all* visible threads.
        // Escape '!' first, in a single pass, so a literal escape marker works.
        return strtr(trim($term), ['!' => '!!', '%' => '!%', '_' => '!_']);
    }
}
