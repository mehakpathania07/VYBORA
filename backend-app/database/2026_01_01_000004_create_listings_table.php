<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('listings', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
            $table->foreignId('category_id')->constrained('categories')->restrictOnDelete();
            $table->foreignId('subcategory_id')->nullable()->constrained('subcategories')->nullOnDelete();
            $table->string('subcategory_name', 120);
            $table->enum('type', ['product', 'service'])->index();
            $table->enum('status', ['active', 'paused', 'sold'])->default('active')->index();
            $table->string('name', 160);
            $table->string('slug', 190)->index();
            $table->text('detail');
            $table->string('country', 100)->index();
            $table->string('state', 120)->index();
            $table->string('city', 120)->index();
            $table->string('city_slug', 140)->index();
            $table->string('area', 140)->index();
            $table->unsignedBigInteger('price')->index();
            $table->string('price_unit', 40)->nullable();
            $table->boolean('featured')->default(false)->index();
            $table->timestamps();

            $table->index(['category_id', 'status']);
            $table->index(['city_slug', 'category_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('listings');
    }
};
