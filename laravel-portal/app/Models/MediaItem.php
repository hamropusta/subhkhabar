<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class MediaItem extends Model
{
    protected $fillable = [
        'title', 'kind', 'group_key', 'group_label_np', 'description',
        'thumbnail_url', 'media_url', 'duration', 'published_date_np',
        'sort_order', 'is_active', 'gallery_images',
    ];

    protected $casts = [
        'is_active' => 'boolean',
        'gallery_images' => 'array',
    ];
}
