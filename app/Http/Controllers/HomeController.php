<?php

namespace App\Http\Controllers;

use Inertia\Inertia;
use App\Models\Service;
use App\Models\Solution;
use App\Models\Seo;
use App\Models\HomeCaseStudy;
use App\Models\Blog;

use App\Models\HomepageSetting;

class HomeController extends Controller
{
    public function index()
    {

        $homepage = HomepageSetting::firstOrCreate([]);

        $caseStudies = HomeCaseStudy::orderBy('sort_order')
            ->orderByDesc('id')
            ->take(4)
            ->get([
                'slug',
                'title', 'title_ja',
                'hero_image',
                'hero_description', 'hero_description_ja',
                'tags', 'tags_ja',
            ]);

        // ── Insights & Resources — latest published blog posts ──
        $insightsCount = max(1, min(6, (int) ($homepage->insights_count ?: 3)));

        $insights = Blog::where('status', 'published')
            ->orderByDesc('published_date')
            ->orderByDesc('id')
            ->take($insightsCount)
            ->get([
                'id', 'slug', 'published_date',
                'category', 'category_ja',
                'title', 'title_ja',
                'short_description', 'short_description_ja',
                'image',
            ])
            ->map(fn ($b) => [
                'id'                   => $b->id,
                'slug'                 => $b->slug,
                'date'                 => $b->published_date?->format('d M Y'),
                'category'             => $b->category,
                'category_ja'          => $b->category_ja,
                'title'                => $b->title,
                'title_ja'             => $b->title_ja,
                'short_description'    => $b->short_description,
                'short_description_ja' => $b->short_description_ja,
                'image'                => $b->image,
            ]);

        return Inertia::render('Index', [

            // ── homepage CMS content ──
            'homepage' => $homepage,
            'seo' => Seo::where('page', 'home')->first(),

            'insights' => $insights,

            'services' => Service::select(
                'id',
                'title',
                'slug',
                'hero_description',
                'title_ja',
                'hero_description_ja'
            )->orderBy('id')->get(),

            'solutions' => Solution::select(
                'id',
                'title',
                'slug',
                'hero_description',
                'title_ja',
                'hero_description_ja'
            )->orderBy('id')->get(),

            'caseStudies' => $caseStudies,
        ]);
    }
}
