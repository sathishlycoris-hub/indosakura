<?php

use App\Models\HomepageSetting;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('homepage_settings', function (Blueprint $table) {
            foreach (HomepageSetting::BILINGUAL as $key) {
                foreach ([$key, $key . '_ja'] as $col) {
                    if (!Schema::hasColumn('homepage_settings', $col)) {
                        $table->text($col)->nullable();
                    }
                }
            }
            foreach (HomepageSetting::URLS as $col) {
                if (!Schema::hasColumn('homepage_settings', $col)) {
                    $table->text($col)->nullable();
                }
            }
            if (!Schema::hasColumn('homepage_settings', 'insights_count')) {
                $table->unsignedTinyInteger('insights_count')->default(3);
            }
            foreach (HomepageSetting::JSON_KEYS as $col) {
                if (!Schema::hasColumn('homepage_settings', $col)) {
                    $table->json($col)->nullable();
                }
            }
        });

        // Fill every new (still empty) field with the default design content
        $row = DB::table('homepage_settings')->first();
        if (!$row) {
            DB::table('homepage_settings')->insert(['created_at' => now(), 'updated_at' => now()]);
            $row = DB::table('homepage_settings')->first();
        }

        $update = [];
        foreach (HomepageSetting::defaults() as $key => $value) {
            if (!property_exists($row, $key) || $row->$key !== null) {
                continue;
            }
            $update[$key] = is_array($value) ? json_encode($value, JSON_UNESCAPED_UNICODE) : $value;
        }
        if ($update) {
            DB::table('homepage_settings')->where('id', $row->id)->update($update);
        }
    }

    public function down(): void
    {
        Schema::table('homepage_settings', function (Blueprint $table) {
            $cols = [];
            foreach (HomepageSetting::BILINGUAL as $key) {
                $cols[] = $key;
                $cols[] = $key . '_ja';
            }
            $cols = array_merge($cols, HomepageSetting::URLS, HomepageSetting::JSON_KEYS, ['insights_count']);
            foreach ($cols as $col) {
                if (Schema::hasColumn('homepage_settings', $col)) {
                    $table->dropColumn($col);
                }
            }
        });
    }
};
