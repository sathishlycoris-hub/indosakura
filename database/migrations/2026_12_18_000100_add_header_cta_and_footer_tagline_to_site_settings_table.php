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
            foreach (['nav7_en', 'nav7_ja', 'nav7_href', 'contact_href'] as $col) {
                if (!Schema::hasColumn('site_settings', $col)) {
                    $table->text($col)->nullable();
                }
            }
            foreach (['footer_tagline_en', 'footer_tagline_ja'] as $col) {
                if (!Schema::hasColumn('site_settings', $col)) {
                    $table->text($col)->nullable();
                }
            }
        });

        // New header (one line): Services, Products, Industries, India Desk,
        // Insights, About, Careers + "Discuss Your Project" button.
        // Editable afterwards in Admin → Site Settings → Header & Nav.
        $values = [
            'nav1_en' => 'Services',   'nav1_ja' => 'サービス',     'nav1_href' => '/services',
            'nav2_en' => 'Products',   'nav2_ja' => 'ソリューション', 'nav2_href' => '/solutions',
            'nav3_en' => 'Industries', 'nav3_ja' => '対応業界',     'nav3_href' => '/#industries',
            'nav4_en' => 'India Desk', 'nav4_ja' => 'インドデスク',  'nav4_href' => '/india-desks',
            'nav5_en' => 'Insights',   'nav5_ja' => 'インサイト',   'nav5_href' => '/blogs',
            'nav6_en' => 'About',      'nav6_ja' => '企業情報',     'nav6_href' => '/corporate-info',
            'nav7_en' => 'Careers',    'nav7_ja' => '採用情報',     'nav7_href' => '/recruitment',
            'contact_label_en' => 'Discuss Your Project',
            'contact_label_ja' => 'プロジェクトを相談する',
            'contact_href'     => '/contact',
            'footer_tagline_en' => "Japan-headquartered technology partner.\nEngineering intelligent enterprise solutions since 2005.",
            'footer_tagline_ja' => "日本発のテクノロジーパートナー。\n2005年よりインテリジェントなエンタープライズソリューションを提供しています。",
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
            foreach (['nav7_en', 'nav7_ja', 'nav7_href', 'contact_href', 'footer_tagline_en', 'footer_tagline_ja'] as $col) {
                if (Schema::hasColumn('site_settings', $col)) {
                    $table->dropColumn($col);
                }
            }
        });
    }
};
