<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        // product_service was VARCHAR(255) -> too short for long "Project Details"
        DB::statement('ALTER TABLE contacts MODIFY product_service TEXT NULL');
    }

    public function down(): void
    {
        DB::statement('ALTER TABLE contacts MODIFY product_service VARCHAR(255) NULL');
    }
};
