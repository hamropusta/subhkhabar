<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Article extends Model
{
    protected $fillable = [
        'title',
        'subtitle',
        'slug',
        'excerpt',
        'content',
        'province',
        'kicker',
        'author_id',
        'author_name',
        'image_url',
        'image_caption',
        'video_url',
        'audio_url',
        'tags',
        'status',
        'section_placement',
        'is_breaking',
        'is_featured',
        'is_popular',
        'published_date_np',
        'views',
        'seo_title',
        'seo_description',
    ];

    protected $casts = [
        'tags' => 'array',
        'is_breaking' => 'boolean',
        'is_featured' => 'boolean',
        'is_popular' => 'boolean',
        'views' => 'integer',
    ];

    public function categories(): BelongsToMany
    {
        return $this->belongsToMany(Category::class, 'article_category');
    }

    public function author(): BelongsTo
    {
        return $this->belongsTo(Author::class);
    }

    public function comments(): HasMany
    {
        return $this->hasMany(Comment::class)->latest();
    }

    public function scopePublished($query)
    {
        return $query->where('status', 'published');
    }

    public function safeBodyHtml(): string
    {
        return \App\Support\HtmlSanitizer::cleanArticleBody($this->content);
    }

    public function safeImageUrl(): string
    {
        $url = trim((string) ($this->image_url ?? ''));
        return \App\Support\HtmlSanitizer::isSafeUrl($url) && $url !== ''
            ? $url
            : '/images/featured_kathmandu.jpg';
    }

    public function youtubeEmbedUrl(): ?string
    {
        $url = trim((string) ($this->video_url ?? ''));
        if ($url === '') {
            return null;
        }
        if (preg_match('/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{6,15})/', $url, $m)) {
            return 'https://www.youtube.com/embed/' . $m[1];
        }
        return null;
    }
}
