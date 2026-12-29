<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('site_settings', function (Blueprint $table) {
            $cols = ['footer_phone', 'footer_email', 'footer_badge_number'];
            foreach (range(1, 3) as $n) {
                foreach (['label', 'label_ja', 'place', 'place_ja', 'url'] as $f) {
                    $cols[] = "fo{$n}_{$f}";
                }
            }
            foreach ($cols as $col) {
                if (!Schema::hasColumn('site_settings', $col)) {
                    $table->text($col)->nullable();
                }
            }
            foreach (['footer_badge_caption', 'footer_badge_caption_ja'] as $col) {
                if (!Schema::hasColumn('site_settings', $col)) {
                    $table->text($col)->nullable();
                }
            }
        });

        $map = fn (string $q) => 'https://www.google.com/maps/search/?api=1&query=' . urlencode($q);

        $values = [
            // Brand block
            'footer_tagline_en' => 'A Japan-headquartered technology company delivering enterprise AI, software development and digital transformation solutions for global businesses.',
            'footer_tagline_ja' => 'エンタープライズAI、ソフトウェア開発、デジタルトランスフォーメーションを世界中のビジネスに提供する、日本本社のテクノロジー企業です。',

            // Column headings
            'footer_solutions_heading_en'   => 'Products',
            'footer_india_desks_heading_en' => 'India-Desk',

            // Company column
            'fc3_en' => 'Leadership', 'fc3_ja' => 'リーダーシップ', 'fc3_href' => '/corporate/team',
            'fc5_en' => 'Contact Us', 'fc5_ja' => 'お問い合わせ',   'fc5_href' => '/contact',

            // Resources column (Privacy / Terms now live in the bottom bar)
            'fr1_en' => 'Insights (Blog)', 'fr1_ja' => 'インサイト（ブログ）', 'fr1_href' => '/blogs',
            'fr2_en' => 'Case Studies',    'fr2_ja' => '導入事例',             'fr2_href' => '/blogs/casestudies',
            'fr3_en' => 'News & Updates',  'fr3_ja' => 'ニュース＆更新情報',   'fr3_href' => '/corporate/press-release',
            'fr4_en' => null, 'fr4_ja' => null, 'fr4_href' => null,

            // Offices row
            'fo1_label' => 'Japan (Headquarters)',       'fo1_label_ja' => '日本（本社）',
            'fo1_place' => 'Tokyo, Japan',               'fo1_place_ja' => '東京、日本',
            'fo1_url'   => $map('Tokyo, Japan'),
            'fo2_label' => 'India (Development Center)', 'fo2_label_ja' => 'インド（開発センター）',
            'fo2_place' => 'Bengaluru, India',           'fo2_place_ja' => 'ベンガルール、インド',
            'fo2_url'   => $map('Bengaluru, India'),
            'fo3_label' => 'USA',                        'fo3_label_ja' => 'アメリカ',
            'fo3_place' => 'California, USA',            'fo3_place_ja' => 'カリフォルニア、アメリカ',
            'fo3_url'   => $map('California, USA'),

            'footer_phone' => '+91 7259219716',
            'footer_email' => 'info@indosakura.com',

            // 21 years badge (drawn by the site; upload a footer logo only to override)
            'footer_badge_number'     => '21',
            'footer_badge_caption'    => 'Years of Innovation, Excellence & Trust',
            'footer_badge_caption_ja' => '革新・卓越・信頼の歴史',
            'footer_logo_image'       => null,
        ];

        $row = DB::table('site_settings')->first();
        if ($row) {
            DB::table('site_settings')->where('id', $row->id)->update($values);
        } else {
            DB::table('site_settings')->insert($values + ['created_at' => now(), 'updated_at' => now()]);
        }
    }

    public function down(): void
    {
        Schema::table('site_settings', function (Blueprint $table) {
            $cols = ['footer_phone', 'footer_email', 'footer_badge_number', 'footer_badge_caption', 'footer_badge_caption_ja'];
            foreach (range(1, 3) as $n) {
                foreach (['label', 'label_ja', 'place', 'place_ja', 'url'] as $f) {
                    $cols[] = "fo{$n}_{$f}";
                }
            }
            foreach ($cols as $col) {
                if (Schema::hasColumn('site_settings', $col)) {
                    $table->dropColumn($col);
                }
            }
        });
    }
};
