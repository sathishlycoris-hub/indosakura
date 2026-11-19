<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Portfolio / Success-story case studies that belong to a Service Landing page.
     * Same field set as solution_case_studies, so the existing
     * Casestudies/Show detail page can render them unchanged.
     */
    public function up(): void
    {
        Schema::create('service_landing_case_studies', function (Blueprint $table) {
            $table->id();
            $table->foreignId('service_landing_id')->constrained('service_landings')->cascadeOnDelete();
            $table->string('slug');
            $table->integer('sort_order')->default(0);

            $table->string('title');
            $table->string('title_ja')->nullable();
            $table->string('subtitle')->nullable();
            $table->string('subtitle_ja')->nullable();
            $table->string('company_name')->nullable();
            $table->string('company_name_ja')->nullable();
            $table->string('ceo_name')->nullable();
            $table->string('ceo_name_ja')->nullable();

            $table->string('logo')->nullable();
            $table->string('hero_image')->nullable();
            $table->string('secondary_image')->nullable();
            $table->string('tags')->nullable();
            $table->string('tags_ja')->nullable();

            $table->longText('hero_description')->nullable();      // short description (also the card text)
            $table->longText('hero_description_ja')->nullable();
            $table->longText('benefit')->nullable();               // "Subject" box
            $table->longText('benefit_ja')->nullable();
            $table->longText('implementation')->nullable();        // "Implementation Effect" box
            $table->longText('implementation_ja')->nullable();
            $table->longText('content')->nullable();               // full content
            $table->longText('content_ja')->nullable();

            $table->string('meta_title')->nullable();
            $table->string('meta_title_ja')->nullable();
            $table->string('meta_description', 500)->nullable();
            $table->string('meta_description_ja', 500)->nullable();
            $table->string('meta_keywords', 500)->nullable();
            $table->string('meta_keywords_ja', 500)->nullable();
            $table->string('og_image')->nullable();

            $table->timestamps();

            $table->unique(['service_landing_id', 'slug']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('service_landing_case_studies');
    }
};
