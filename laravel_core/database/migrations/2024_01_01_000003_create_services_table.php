<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('services', function (Blueprint $table) {
            $table->id();
            $table->string('title');
            $table->string('title_bn')->nullable();
            $table->string('slug')->unique();
            $table->text('description');
            $table->text('description_bn')->nullable();
            $table->enum('pricing_model', ['fixed', 'starting_from'])->default('starting_from');
            $table->decimal('price', 12, 2)->default(0);
            $table->string('currency', 10)->default('BDT');
            $table->string('category')->nullable();
            $table->string('category_bn')->nullable();
            $table->string('icon', 50)->default('code');
            $table->string('gradient', 50)->nullable();
            $table->json('features')->nullable();
            $table->json('features_bn')->nullable();
            $table->json('perks')->nullable();
            $table->boolean('is_active')->default(true);
            $table->integer('sort')->default(0);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('services');
    }
};
