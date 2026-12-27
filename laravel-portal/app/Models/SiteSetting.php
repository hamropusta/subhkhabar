<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class SiteSetting extends Model
{
    protected $fillable = [
        'site_name', 'tagline', 'address', 'phone1', 'phone2',
        'editorial_email', 'ads_email', 'director', 'editor_in_chief', 'registration_no',
    ];
}
