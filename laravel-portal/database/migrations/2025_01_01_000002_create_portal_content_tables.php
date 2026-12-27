<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('articles', function (Blueprint $table) {
            $table->id();
            $table->string('title', 240);
            $table->string('subtitle', 320)->nullable();
            $table->string('slug', 160)->unique();
            $table->string('excerpt', 600);
            $table->longText('content');
            $table->string('province', 40)->nullable()->index();
            $table->string('kicker', 80)->nullable();
            $table->foreignId('author_id')->nullable()->constrained('authors')->nullOnDelete();
            $table->string('author_name', 120);
            $table->string('image_url', 600);
            $table->string('image_caption', 300)->nullable();
            $table->string('video_url', 600)->nullable();
            $table->string('audio_url', 600)->nullable();
            $table->json('tags')->nullable();
            $table->enum('status', ['published', 'draft', 'scheduled'])->default('published')->index();
            $table->string('section_placement', 60)->default('news_list')->index();
            $table->boolean('is_breaking')->default(false);
            $table->boolean('is_featured')->default(false);
            $table->boolean('is_popular')->default(false);
            $table->string('published_date_np', 80);
            $table->unsignedInteger('views')->default(0);
            $table->string('seo_title', 180)->nullable();
            $table->string('seo_description', 360)->nullable();
            $table->timestamps();
        });

        // Many-to-many pivot table enabling Multi-Category News Posting
        Schema::create('article_category', function (Blueprint $table) {
            $table->id();
            $table->foreignId('article_id')->constrained('articles')->cascadeOnDelete();
            $table->foreignId('category_id')->constrained('categories')->cascadeOnDelete();
            $table->unique(['article_id', 'category_id']);
        });

        Schema::create('media_items', function (Blueprint $table) {
            $table->id();
            $table->string('title', 220);
            $table->enum('kind', ['video', 'short', 'podcast', 'playlist', 'gallery', 'audio']);
            $table->string('group_key', 60)->index();
            $table->string('group_label_np', 80);
            $table->text('description')->nullable();
            $table->string('thumbnail_url', 600);
            $table->string('media_url', 600)->nullable();
            $table->string('duration', 20)->nullable();
            $table->string('published_date_np', 80);
            $table->integer('sort_order')->default(0);
            $table->boolean('is_active')->default(true);
            $table->json('gallery_images')->nullable();
            $table->timestamps();
        });

        Schema::create('advertisements', function (Blueprint $table) {
            $table->id();
            $table->string('title', 120);
            $table->string('position', 60)->index();
            $table->string('size_label', 40);
            $table->string('image_url', 600)->nullable();
            $table->string('target_url', 600)->nullable();
            $table->date('start_date')->nullable();
            $table->date('expiry_date')->nullable();
            $table->boolean('is_active')->default(true);
            $table->unsignedInteger('impressions')->default(0);
            $table->unsignedInteger('clicks')->default(0);
            $table->timestamps();
        });

        Schema::create('comments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('article_id')->constrained('articles')->cascadeOnDelete();
            $table->foreignId('user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->string('author_name', 120);
            $table->text('body');
            $table->enum('status', ['approved', 'pending', 'hidden'])->default('approved');
            $table->timestamps();
        });

        Schema::create('subscribers', function (Blueprint $table) {
            $table->id();
            $table->string('email', 200)->unique();
            $table->timestamps();
        });

        // Bilingual Ethnicities, Languages & Cultures Directory (includes Sunuwar/Koinch)
        Schema::create('cultures', function (Blueprint $table) {
            $table->id();
            $table->string('slug', 100)->unique();
            $table->string('name_np', 120);
            $table->string('name_en', 120);
            $table->enum('group_key', ['janajati', 'khas_arya', 'madhesi', 'other'])->default('janajati');
            $table->string('region_np', 200);
            $table->string('region_en', 200);
            $table->string('language_np', 200);
            $table->string('language_en', 200);
            $table->string('festivals_np', 300);
            $table->string('festivals_en', 300);
            $table->string('tradition_np', 400);
            $table->string('tradition_en', 400);
            $table->text('description_np');
            $table->text('description_en');
            $table->timestamps();
        });

        // Owner-isolated Personal Calendar Events & Reminders
        Schema::create('calendar_events', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
            $table->string('title', 180);
            $table->date('event_date');
            $table->string('event_time', 20)->nullable();
            $table->text('note')->nullable();
            $table->enum('category', ['personal', 'reminder', 'meeting', 'festival'])->default('reminder');
            $table->boolean('completed')->default(false);
            $table->timestamps();
            $table->index(['user_id', 'event_date']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('calendar_events');
        Schema::dropIfExists('cultures');
        Schema::dropIfExists('subscribers');
        Schema::dropIfExists('comments');
        Schema::dropIfExists('advertisements');
        Schema::dropIfExists('media_items');
        Schema::dropIfExists('article_category');
        Schema::dropIfExists('articles');
    }
};
