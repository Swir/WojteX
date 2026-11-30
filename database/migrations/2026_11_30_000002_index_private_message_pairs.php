<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::table('private_messages', static function (Blueprint $table): void {
            $table->index(['sender_id', 'recipient_id', 'id'], 'private_messages_pair_index');
        });
    }

    public function down(): void
    {
        Schema::table('private_messages', static function (Blueprint $table): void {
            $table->dropIndex('private_messages_pair_index');
        });
    }
};
