<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\CaseStudyPage;
use App\Models\IndiaDesk;
use App\Models\ServiceLandingCaseStudy;
use Illuminate\Http\Request;
use Inertia\Inertia;

class AdminCaseStudyController extends Controller
{
    /**
     * Read-only aggregated view. Actual editing happens inside each
     * India Desk's edit sheet (Admin/IndiaDesks/Index.tsx) or each
     * Service Landing's edit sheet (Admin/ServiceLanding/Index.tsx).
     */
    public function index()
    {
        return Inertia::render('Admin/CaseStudies/Index', [
            'caseStudies' => IndiaDesk::allCaseStudiesFlattened()
                ->map(fn ($c) => array_merge($c, ['parent_type' => 'india_desk']))
                ->concat(
                    // Service Landing success stories — edited inside the Service Landing sheet
                    ServiceLandingCaseStudy::with('landing:id,slug,title,title_ja')
                        ->orderBy('service_landing_id')->orderBy('sort_order')->get()
                        ->map(fn ($cs) => [
                            'slug'                  => $cs->slug,
                            'title'                 => $cs->title,
                            'title_ja'              => $cs->title_ja,
                            'hero_image'            => $cs->hero_image,
                            'logo'                  => $cs->logo,
                            'parent_type'           => 'service_landing',
                            'service_landing_id'    => $cs->service_landing_id,
                            'service_landing_slug'  => $cs->landing?->slug,
                            'service_landing_title' => $cs->landing?->title,
                        ])
                )->values(),
            'pageData'    => CaseStudyPage::first(),
        ]);
    }

    public function updatePage(Request $request)
    {
        $data = $request->validate([
            'hero_title'       => 'nullable|string|max:255',
            'hero_title_ja'    => 'nullable|string|max:255',
            'hero_subtitle'    => 'nullable|string|max:255',
            'hero_subtitle_ja' => 'nullable|string|max:255',
        ]);

        CaseStudyPage::updateOrCreate(['id' => 1], $data);

        return back()->with('success', 'Page settings saved');
    }
}