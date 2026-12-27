<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Culture extends Model
{
    protected $fillable = [
        'slug', 'name_np', 'name_en', 'group_key',
        'region_np', 'region_en', 'language_np', 'language_en',
        'festivals_np', 'festivals_en', 'tradition_np', 'tradition_en',
        'description_np', 'description_en',
    ];
}
