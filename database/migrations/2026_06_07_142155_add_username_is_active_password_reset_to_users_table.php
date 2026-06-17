<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Str;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->string('username')->unique()->nullable()->after('name');
            $table->boolean('is_active')->default(true)->after('password');
            $table->timestamp('password_reset_requested_at')->nullable()->after('is_active');
        });

        // Backfill username for existing users (email-prefix + id for uniqueness)
        foreach (DB::table('users')->get() as $user) {
            $base = Str::slug(Str::before($user->email, '@'), '_') ?: 'user';
            DB::table('users')
                ->where('id', $user->id)
                ->update(['username' => $base . '_' . $user->id]);
        }

        Schema::table('users', function (Blueprint $table) {
            $table->string('username')->nullable(false)->change();
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropUnique(['username']);
            $table->dropColumn(['username', 'is_active', 'password_reset_requested_at']);
        });
    }
};
