<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Advertisement extends Model
{
    protected $fillable = [
        'title', 'position', 'size_label', 'image_url', 'target_url',
        'start_date', 'expiry_date', 'is_active', 'impressions', 'clicks',
    ];

    protected $casts = [
        'is_active' => 'boolean',
        'start_date' => 'date',
        'expiry_date' => 'date',
    ];

    public function scopeCurrentlyActive($query)
    {
        $today = now()->toDateString();

        return $query
            ->where('is_active', true)
            ->where(function ($q) use ($today) {
                $q->whereNull('start_date')->orWhereDate('start_date', '<=', $today);
            })
            ->where(function ($q) use ($today) {
                $q->whereNull('expiry_date')->orWhereDate('expiry_date', '>=', $today);
            });
    }

    public function statusKey(): string
    {
        if (!$this->is_active) {
            return 'paused';
        }
        $today = now()->startOfDay();
        if ($this->start_date && $this->start_date->startOfDay()->gt($today)) {
            return 'scheduled';
        }
        if ($this->expiry_date && $this->expiry_date->startOfDay()->lt($today)) {
            return 'expired';
        }
        return 'active';
    }

    public function statusLabelNp(): string
    {
        return match ($this->statusKey()) {
            'active' => 'सक्रिय',
            'scheduled' => 'आगामी',
            'expired' => 'समाप्त (Expired)',
            default => 'बन्द',
        };
    }
}
