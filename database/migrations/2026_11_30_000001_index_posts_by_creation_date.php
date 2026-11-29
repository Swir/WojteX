<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::table('posts', static function (Blueprint $table): void {
            $table->index(['created_at', 'thread_id', 'id'], 'posts_creation_activity_index');
        });
    }

    public function down(): void
    {
        Schema::table('posts', static function (Blueprint $table): void {
            $table->dropIndex('posts_creation_activity_index');
        });
    }
};
