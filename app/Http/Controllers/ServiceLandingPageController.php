<?php
// app/Http/Controllers/ServiceLandingPageController.php

namespace App\Http\Controllers;

use App\Models\Service;
use App\Models\ServiceLanding;
use Inertia\Inertia;

class ServiceLandingPageController extends Controller
{
    /** GET /services/{slug}  (reached through ServicePageController@show when no service has this slug) */
    public function show(string $slug)
    {
        $landing = ServiceLanding::with('service:id,title,title_ja,slug')
            ->where('slug', $slug)
            ->where('is_published', true)
            ->firstOrFail();

        $lang = app()->getLocale();

        // Portfolio / success stories → cards with title + short description + "View more"
        $caseStudies = $landing->caseStudies->map(fn ($cs) => [
            'slug'           => $cs->slug,
            'title'          => $cs->title,
            'title_ja'       => $cs->title_ja,
            'description'    => $cs->excerpt('en'),
            'description_ja' => $cs->excerpt('ja'),
            'company_name'   => $cs->company_name,
            'company_name_ja'=> $cs->company_name_ja,
            'tags'           => $cs->tags,
            'tags_ja'        => $cs->tags_ja,
            'logo'           => \App\Models\ServiceLandingCaseStudy::mediaUrl($cs->logo),
            'hero_image'     => \App\Models\ServiceLandingCaseStudy::mediaUrl($cs->hero_image),
        ])->values();

        return Inertia::render('Services/Landing', [
            'lang'        => $lang,
            'landing'     => $landing->makeHidden('caseStudies'),
            'caseStudies' => $caseStudies,
            'pageSeo' => [
                'meta_title'       => $landing->getEffectiveMetaTitle($lang),
                'meta_description' => $landing->getEffectiveMetaDescription($lang),
                'meta_keywords'    => $lang === 'ja'
                    ? ($landing->meta_keywords_ja ?? $landing->meta_keywords ?? '')
                    : ($landing->meta_keywords ?? ''),
                'og_image'         => $landing->og_image
                    ? asset('storage/' . $landing->og_image)
                    : ($landing->hero_image ? asset('storage/' . $landing->hero_image) : null),
            ],
            'serviceNav' => Service::select('title', 'title_ja', 'slug')->orderBy('id')->get(),
        ]);
    }

    /** GET /services/{landingSlug}/case-studies/{caseSlug} — the "View more" page */
    public function showCaseStudy(string $landingSlug, string $caseSlug)
    {
        $landing = ServiceLanding::where('slug', $landingSlug)->where('is_published', true)->firstOrFail();
        $cs = $landing->findCaseStudyBySlug($caseSlug);

        abort_unless($cs, 404);

        $lang = app()->getLocale();
        $cs->setRelation('landing', $landing);

        $related = $landing->caseStudies()->where('id', '!=', $cs->id)->take(3)->get()
            ->map(function ($rc) use ($landing) {
                $rc->setRelation('landing', $landing);
                return $rc->toPublicArray();
            })->values();

        return Inertia::render('Casestudies/Show', [
            'caseStudy'    => $cs->toPublicArray(),
            'relatedCases' => $related,
            'lang'         => $lang,
            'pageSeo' => [
                'meta_title'       => $cs->getEffectiveMetaTitle($lang),
                'meta_description' => $cs->getEffectiveMetaDescription($lang),
                'meta_keywords'    => $lang === 'ja'
                    ? ($cs->meta_keywords_ja ?? $cs->meta_keywords ?? '')
                    : ($cs->meta_keywords ?? ''),
                'og_image' => $cs->og_image
                    ? asset('storage/' . $cs->og_image)
                    : ($cs->hero_image ? asset('storage/' . $cs->hero_image) : null),
            ],
        ]);
    }
}
