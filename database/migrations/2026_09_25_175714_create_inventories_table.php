<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('inventories', function (Blueprint $table) {
            $table->id();
            $table->foreignId('product_id')->constrained()->restrictOnDelete();
            $table->foreignId('supplier_id');
            $table->string('sku')->nullable();
            $table->string('name')->nullable();
            $table->decimal('item_cost', 10, 2)->nullable();
            $table->integer('quantity')->nullable();
            $table->foreignId('added_by')->nullable()->constrained('users')->nullOnDelete();
            $table->string('image_path')->nullable();
            $table->string('description')->nullable();
            $table->unsignedInteger('reorder_level')->nullable();
            $table->foreignId('category_id')->nullable();
            $table->dateTime('date_added')->nullable();
            $table->unique(['supplier_id', 'product_id']);
            $table->timestamps();
        });

    }

    public function down(): void
    {
        Schema::dropIfExists('inventories');
    }
};
