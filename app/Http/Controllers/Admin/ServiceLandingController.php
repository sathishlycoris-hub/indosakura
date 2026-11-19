<?php
// app/Http/Controllers/Admin/ServiceLandingController.php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Service;
use App\Models\ServiceLanding;
use App\Models\ServiceLandingCaseStudy;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Inertia\Inertia;

class ServiceLandingController extends Controller
{
    /** Case-study columns that come straight from the form (media handled separately). */
    private const CS_TEXT = [
        'title', 'title_ja', 'subtitle', 'subtitle_ja',
        'company_name', 'company_name_ja', 'ceo_name', 'ceo_name_ja',
        'tags', 'tags_ja', 'hero_description', 'hero_description_ja',
        'benefit', 'benefit_ja', 'implementation', 'implementation_ja',
        'content', 'content_ja',
        'meta_title', 'meta_title_ja', 'meta_description', 'meta_description_ja',
        'meta_keywords', 'meta_keywords_ja',
    ];

    public function index(Request $request)
    {
        return Inertia::render('Admin/ServiceLanding/Index', [
            'landings' => ServiceLanding::with(['service:id,title,slug', 'caseStudies'])
                ->orderBy('sort_order')->orderByDesc('id')->get(),
            'services' => Service::select('id', 'title', 'slug')->orderBy('id')->get(),
            'baseUrl'  => url('/services'),
            // /admin/service-landings?open=ID → opens that record's edit sheet
            // (used by the "Edit in Service Landing" link in Insights → Case Studies)
            'openId'   => $request->integer('open') ?: null,
        ]);
    }

    private function validateAndDecode(Request $request, ?int $ignoreId = null): array
    {
        $request->validate([
            'service_id'           => 'nullable|exists:services,id',
            'title'                => 'required|string|max:255',
            'title_ja'             => 'nullable|string|max:255',
            'slug'                 => [
                'required', 'string', 'max:255', 'regex:/^[a-z0-9]+(?:-[a-z0-9]+)*$/',
                'unique:service_landings,slug,' . ($ignoreId ?? 'NULL'),
                function ($attr, $value, $fail) {
                    // /services/{slug} is shared with real services, so a landing slug must not clash
                    if ($value === 'landing' || Service::where('slug', $value)->exists()) {
                        $fail('This name is already used by a service page. Please choose a different name.');
                    }
                },
            ],
            'card_description'     => 'nullable|string',
            'card_description_ja'  => 'nullable|string',
            'eyebrow'              => 'nullable|string|max:255',
            'eyebrow_ja'           => 'nullable|string|max:255',
            'subtitle'             => 'nullable|string',
            'subtitle_ja'          => 'nullable|string',
            'hero_description'     => 'nullable|string',
            'hero_description_ja'  => 'nullable|string',
            'intro'                => 'nullable|string',
            'intro_ja'             => 'nullable|string',
            'cta_label'            => 'nullable|string|max:255',
            'cta_label_ja'         => 'nullable|string|max:255',
            'cta_url'              => 'nullable|string|max:255',
            'secondary_cta_label'  => 'nullable|string|max:255',
            'secondary_cta_label_ja' => 'nullable|string|max:255',
            'secondary_cta_url'    => 'nullable|string|max:255',
            'cta_title'            => 'nullable|string|max:255',
            'cta_title_ja'         => 'nullable|string|max:255',
            'cta_description'      => 'nullable|string',
            'cta_description_ja'   => 'nullable|string',
            'hero_image'           => 'nullable|image|max:4096',
            'meta_title'           => 'nullable|string|max:255',
            'meta_title_ja'        => 'nullable|string|max:255',
            'meta_description'     => 'nullable|string|max:500',
            'meta_description_ja'  => 'nullable|string|max:500',
            'meta_keywords'        => 'nullable|string|max:500',
            'meta_keywords_ja'     => 'nullable|string|max:500',
            'og_image'             => 'nullable|image|max:4096',
            'case_studies'         => 'nullable',
            'case_study_logos'              => 'nullable|array',
            'case_study_logos.*'            => 'nullable|image|max:2048',
            'case_study_hero_images'        => 'nullable|array',
            'case_study_hero_images.*'      => 'nullable|image|max:4096',
            'case_study_secondary_images'   => 'nullable|array',
            'case_study_secondary_images.*' => 'nullable|image|max:4096',
        ], [
            'title.required' => 'The landing page title is required.',
            'slug.regex'     => 'Slug may only contain lowercase letters, numbers and hyphens.',
            'slug.unique'    => 'This slug is already used by another landing page.',
        ]);

        $decoded = [];
        foreach (ServiceLanding::JSON_KEYS as $key) {
            $val = $request->filled($key) ? json_decode($request->input($key), true) : null;
            $decoded[$key] = is_array($val) ? $val : [];
        }
        return $decoded;
    }

    private function decodeCaseStudies(Request $request): array
    {
        $val = $request->filled('case_studies') ? json_decode($request->input('case_studies'), true) : [];
        return is_array($val) ? array_values($val) : [];
    }

    private function buildPayload(Request $request, array $decoded, ?string $hero, ?string $og): array
    {
        $slug = Str::slug(trim($request->input('slug', '')) ?: $request->input('title', 'landing-' . time()));

        $plain = [
            'title', 'title_ja', 'card_description', 'card_description_ja',
            'eyebrow', 'eyebrow_ja', 'subtitle', 'subtitle_ja',
            'hero_description', 'hero_description_ja',
            'cta_label', 'cta_label_ja',
            'secondary_cta_label', 'secondary_cta_label_ja', 'secondary_cta_url',
            'intro', 'intro_ja',
            'cta_title', 'cta_title_ja', 'cta_description', 'cta_description_ja',
            'meta_title', 'meta_title_ja', 'meta_description', 'meta_description_ja',
            'meta_keywords', 'meta_keywords_ja',
        ];

        $payload = [
            'service_id'   => $request->filled('service_id') ? (int) $request->input('service_id') : null,
            'slug'         => $slug,
            'sort_order'   => (int) $request->input('sort_order', 0),
            'is_published' => $request->boolean('is_published', true),
            'cta_url'      => $request->input('cta_url') ?: '/contact',
            'hero_image'   => $hero,
            'og_image'     => $og,
        ];
        foreach ($plain as $f) {
            $payload[$f] = $request->input($f);
        }

        return array_merge($payload, $decoded);
    }

    /**
     * Replace this landing's case studies with the list from the form.
     *  - rows are matched by their database id (stable even when the admin removes/reorders items)
     *  - a newly uploaded file replaces the old one; otherwise the stored file is kept
     *  - files of removed case studies are deleted
     *  - slugs are made unique inside the landing page and kept stable on edit
     */
    private function syncCaseStudies(Request $request, ServiceLanding $landing, array $items): void
    {
        $existing = $landing->caseStudies()->get()->keyBy('id');
        $usedSlugs = [];
        $keptIds = [];

        $media = [
            'logo'            => ['case_study_logos',            'service-landings/cs_logos'],
            'hero_image'      => ['case_study_hero_images',      'service-landings/cs_hero'],
            'secondary_image' => ['case_study_secondary_images', 'service-landings/cs_secondary'],
        ];

        $order = 0;
        foreach ($items as $i => $c) {
            $title = trim((string) ($c['title'] ?? ''));
            if ($title === '') continue; // ignore blank rows

            $old = isset($c['id']) ? $existing->get((int) $c['id']) : null;

            // ── slug ──
            $base = Str::slug($c['slug'] ?? '') ?: Str::slug($title) ?: 'case-study-' . ($i + 1);
            $slug = $base;
            $n = 2;
            while (in_array($slug, $usedSlugs, true)) {
                $slug = $base . '-' . $n++;
            }
            $usedSlugs[] = $slug;

            $data = ['slug' => $slug, 'sort_order' => $order++];
            foreach (self::CS_TEXT as $f) {
                $data[$f] = $c[$f] ?? null;
            }
            $data['title'] = $title;

            // ── media ──
            foreach ($media as $field => [$fileKey, $dir]) {
                $current = $old?->{$field};
                if ($request->hasFile("{$fileKey}.{$i}")) {
                    $this->deleteFile($current);
                    $current = $request->file("{$fileKey}.{$i}")->store($dir, 'public');
                }
                $data[$field] = $current;
            }
            $data['og_image'] = $old?->og_image;

            if ($old) {
                $old->update($data);
                $keptIds[] = $old->id;
            } else {
                $keptIds[] = $landing->caseStudies()->create($data)->id;
            }
        }

        // removed in the form → delete rows + their files
        foreach ($existing as $id => $row) {
            if (!in_array($id, $keptIds, true)) {
                $this->deleteCaseStudyFiles($row);
                $row->delete();
            }
        }
    }

    private function deleteFile(?string $path): void
    {
        if ($path && !Str::startsWith($path, ['http://', 'https://']) && Storage::disk('public')->exists($path)) {
            Storage::disk('public')->delete($path);
        }
    }

    private function deleteCaseStudyFiles(ServiceLandingCaseStudy $cs): void
    {
        foreach (['logo', 'hero_image', 'secondary_image', 'og_image'] as $f) {
            $this->deleteFile($cs->{$f});
        }
    }

    public function store(Request $request)
    {
        $decoded = $this->validateAndDecode($request);
        $caseStudies = $this->decodeCaseStudies($request);

        DB::transaction(function () use ($request, $decoded, $caseStudies) {
            $hero = $request->hasFile('hero_image')
                ? $request->file('hero_image')->store('service-landings', 'public') : null;
            $og = $request->hasFile('og_image')
                ? $request->file('og_image')->store('service-landings/og', 'public') : null;

            $landing = ServiceLanding::create($this->buildPayload($request, $decoded, $hero, $og));
            $this->syncCaseStudies($request, $landing, $caseStudies);
        });

        return back()->with('success', 'Service landing page saved successfully.');
    }

    public function update(Request $request, ServiceLanding $serviceLanding)
    {
        $decoded = $this->validateAndDecode($request, $serviceLanding->id);
        $caseStudies = $this->decodeCaseStudies($request);

        DB::transaction(function () use ($request, $serviceLanding, $decoded, $caseStudies) {
            $hero = $serviceLanding->hero_image;
            if ($request->hasFile('hero_image')) {
                $this->deleteFile($hero);
                $hero = $request->file('hero_image')->store('service-landings', 'public');
            }

            $og = $serviceLanding->og_image;
            if ($request->hasFile('og_image')) {
                $this->deleteFile($og);
                $og = $request->file('og_image')->store('service-landings/og', 'public');
            }

            $serviceLanding->update($this->buildPayload($request, $decoded, $hero, $og));
            $this->syncCaseStudies($request, $serviceLanding, $caseStudies);
        });

        return back()->with('success', 'Service landing page updated successfully.');
    }

    public function destroy(ServiceLanding $serviceLanding)
    {
        DB::transaction(function () use ($serviceLanding) {
            foreach ($serviceLanding->caseStudies as $cs) {
                $this->deleteCaseStudyFiles($cs);
            }
            foreach (['hero_image', 'og_image'] as $img) {
                $this->deleteFile($serviceLanding->{$img});
            }
            $serviceLanding->delete(); // case study rows are removed by the foreign key cascade
        });

        return back()->with('success', 'Service landing page deleted successfully.');
    }
}
