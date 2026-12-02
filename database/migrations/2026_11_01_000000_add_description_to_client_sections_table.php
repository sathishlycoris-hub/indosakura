<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('client_sections', function (Blueprint $table) {
            if (!Schema::hasColumn('client_sections', 'link')) {
                $table->string('link', 500)->nullable()->after('name');
            }
            if (!Schema::hasColumn('client_sections', 'description')) {
                $table->text('description')->nullable();
            }
            if (!Schema::hasColumn('client_sections', 'description_ja')) {
                $table->text('description_ja')->nullable();
            }
        });
    }

    public function down(): void
    {
        Schema::table('client_sections', function (Blueprint $table) {
            foreach (['description', 'description_ja'] as $col) {
                if (Schema::hasColumn('client_sections', $col)) {
                    $table->dropColumn($col);
                }
            }
        });
    }
};
