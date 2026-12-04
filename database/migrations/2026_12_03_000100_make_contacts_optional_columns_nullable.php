<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * The popup form only collects name, email, phone and project details,
     * so every other column must accept NULL. Safe to run even if already nullable.
     */
    public function up(): void
    {
        $cols = [
            'classification' => 'JSON',
            'expected_date'  => 'VARCHAR(255)',
            'company_name'   => 'VARCHAR(255)',
            'name_ja'        => 'VARCHAR(255)',
            'address_type'   => 'VARCHAR(255)',
            'zip_code'       => 'VARCHAR(255)',
            'address'        => 'VARCHAR(255)',
            'language'       => 'VARCHAR(2)',
        ];

        foreach ($cols as $col => $type) {
            if (Schema::hasColumn('contacts', $col)) {
                DB::statement("ALTER TABLE contacts MODIFY `$col` $type NULL");
            }
        }
    }

    public function down(): void
    {
        // intentionally left empty
    }
};
