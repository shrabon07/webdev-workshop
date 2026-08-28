<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Service extends Model
{
    use HasFactory;

    protected $fillable = [
        'title',
        'title_bn',
        'slug',
        'description',
        'description_bn',
        'pricing_model',
        'price',
        'currency',
        'category',
        'category_bn',
        'icon',
        'gradient',
        'features',
        'features_bn',
        'perks',
        'is_active',
        'sort',
    ];

    protected $casts = [
        'features' => 'array',
        'features_bn' => 'array',
        'perks' => 'array',
        'price' => 'decimal:2',
        'is_active' => 'boolean',
    ];

    public function orders()
    {
        return $this->hasMany(Order::class);
    }

    /** Localized helper based on given locale */
    public function translatedTitle(string $locale = 'en'): string
    {
        return $locale === 'bn' && $this->title_bn ? $this->title_bn : $this->title;
    }
}
