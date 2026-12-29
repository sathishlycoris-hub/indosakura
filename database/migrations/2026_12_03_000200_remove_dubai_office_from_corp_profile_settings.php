<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        DB::table('corp_profile_settings')->update([
            'loc5_name'       => null,
            'loc5_name_ja'    => null,
            'loc5_address'    => null,
            'loc5_address_ja' => null,
        ]);
    }

    public function down(): void
    {
        // data removal is intentional; nothing to restore
    }
};
