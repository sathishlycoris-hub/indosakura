<?php
// app/Models/ServiceLandingCaseStudy.php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Str;

class ServiceLandingCaseStudy extends Model
{
    use HasFactory;

    protected $fillable = [
        'service_landing_id', 'slug', 'sort_order',
        'title', 'title_ja', 'subtitle', 'subtitle_ja',
        'company_name', 'company_name_ja', 'ceo_name', 'ceo_name_ja',
        'logo', 'hero_image', 'secondary_image', 'tags', 'tags_ja',
        'hero_description', 'hero_description_ja',
        'benefit', 'benefit_ja', 'implementation', 'implementation_ja',
        'content', 'content_ja',
        'meta_title', 'meta_title_ja', 'meta_description', 'meta_description_ja',
        'meta_keywords', 'meta_keywords_ja', 'og_image',
    ];

    public function landing()
    {
        return $this->belongsTo(ServiceLanding::class, 'service_landing_id');
    }

    /** Media is stored as a relative path on the public disk; the site needs a full URL. */
    public static function mediaUrl(?string $path): ?string
    {
        if (!$path) return null;
        return Str::startsWith($path, ['http://', 'https://']) ? $path : asset('storage/' . ltrim($path, '/'));
    }

    public function getEffectiveMetaTitle(string $lang = 'en'): string
    {
        $field = $lang === 'ja' ? 'meta_title_ja' : 'meta_title';
        return $this->{$field}
            ?: ($lang === 'ja' ? $this->title_ja : null)
            ?: $this->title
            ?: '';
    }

    public function getEffectiveMetaDescription(string $lang = 'en'): string
    {
        $field = $lang === 'ja' ? 'meta_description_ja' : 'meta_description';
        $fallback = $lang === 'ja'
            ? ($this->hero_description_ja ?: $this->hero_description ?: '')
            : ($this->hero_description ?: '');

        return $this->{$field} ?: Str::limit(trim(strip_tags($fallback)), 300, '');
    }

    /**
     * Shape used by Casestudies/Show.tsx (detail + related cards).
     * The parent landing relation must be loaded.
     */
    public function toPublicArray(): array
    {
        return [
            'slug'                => $this->slug,
            'title'               => $this->title,
            'title_ja'            => $this->title_ja,
            'subtitle'            => $this->subtitle,
            'subtitle_ja'         => $this->subtitle_ja,
            'company_name'        => $this->company_name,
            'company_name_ja'     => $this->company_name_ja,
            'ceo_name'            => $this->ceo_name,
            'ceo_name_ja'         => $this->ceo_name_ja,
            'logo'                => self::mediaUrl($this->logo),
            'tags'                => $this->tags,
            'tags_ja'             => $this->tags_ja,
            'hero_description'    => $this->hero_description,
            'hero_description_ja' => $this->hero_description_ja,
            'content'             => $this->content,
            'content_ja'          => $this->content_ja,
            'benefit'             => $this->benefit,
            'benefit_ja'          => $this->benefit_ja,
            'implementation'      => $this->implementation,
            'implementation_ja'   => $this->implementation_ja,
            // Show.tsx builds <img src="/storage/{hero_image}"> style paths itself for these two
            'hero_image'          => $this->hero_image,
            'secondary_image'     => $this->secondary_image,
            'parent_type'         => 'service_landing',
            'landing_slug'        => $this->landing?->slug,
            'landing_title'       => $this->landing?->title,
            'landing_title_ja'    => $this->landing?->title_ja,
        ];
    }

    /** Plain-text card excerpt for the landing page. */
    public function excerpt(string $lang = 'en', int $limit = 220): string
    {
        $html = $lang === 'ja' ? ($this->hero_description_ja ?: $this->hero_description) : $this->hero_description;
        $text = trim(preg_replace('/\s+/', ' ', html_entity_decode(strip_tags((string) $html))));
        return Str::limit($text, $limit);
    }
}
