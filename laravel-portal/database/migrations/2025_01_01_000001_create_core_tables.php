<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('users', function (Blueprint $table) {
            $table->id();
            $table->string('name', 120);
            $table->string('email', 200)->unique();
            $table->timestamp('email_verified_at')->nullable();
            $table->string('password');
            $table->enum('role', ['reader', 'author', 'reporter', 'editor', 'admin', 'super_admin'])->default('reader');
            $table->string('avatar_url', 600)->nullable();
            $table->rememberToken();
            $table->timestamps();
        });

        Schema::create('sessions', function (Blueprint $table) {
            $table->string('id')->primary();
            $table->foreignId('user_id')->nullable()->index();
            $table->string('ip_address', 45)->nullable();
            $table->text('user_agent')->nullable();
            $table->longText('payload');
            $table->integer('last_activity')->index();
        });

        Schema::create('site_settings', function (Blueprint $table) {
            $table->id();
            $table->string('site_name', 120);
            $table->string('tagline', 220)->nullable();
            $table->string('address', 220)->nullable();
            $table->string('phone1', 60)->nullable();
            $table->string('phone2', 60)->nullable();
            $table->string('editorial_email', 160);
            $table->string('ads_email', 160)->nullable();
            $table->string('director', 120);
            $table->string('editor_in_chief', 120);
            $table->string('registration_no', 120);
            $table->timestamps();
        });

        Schema::create('categories', function (Blueprint $table) {
            $table->id();
            $table->string('slug', 80)->unique();
            $table->string('name_np', 80);
            $table->string('name_en', 80);
            $table->integer('sort_order')->default(0);
            $table->boolean('is_active')->default(true);
            $table->string('description', 300)->nullable();
            $table->timestamps();
        });

        Schema::create('authors', function (Blueprint $table) {
            $table->id();
            $table->string('name', 120);
            $table->string('role', 80)->default('संवाददाता');
            $table->text('bio')->nullable();
            $table->string('avatar_url', 600)->nullable();
            $table->string('initials', 8)->default('सं');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('authors');
        Schema::dropIfExists('categories');
        Schema::dropIfExists('site_settings');
        Schema::dropIfExists('sessions');
        Schema::dropIfExists('users');
    }
};
