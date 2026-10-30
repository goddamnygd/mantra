<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        //this one is for the customer has kulang sa binayad or walang pera pwede si seller mag hold sa carts
        Schema::create('hold_item', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('tenant_id')->index();
            $table->foreignId('customer_id')->constrained();
            $table->unsignedBigInteger('seller_id');
            $table->foreign('seller_id')->references('users_id')->on('user');
            $table->string('status');
            $table->integer('quantity');
            $table->decimal('total_amount', 10, 2)->default(0);
            $table->decimal('amount_paid', 10, 2)->default(0);
            $table->timestamp('hold_until')->nullable();
            $table->unsignedBigInteger('transaction_id')->nullable();
            $table->timestamps();
        });

        Schema::create('', function (){

        });
        //this part for the hold cart payment
        Schema::create('hold_cart_payment', function (Blueprint $table){
            $table->id();
            $table->foreignId('hold_cart_id')->constrained()->cascadeOnDelete();
            $table->unsignedBigInteger('product_id');
            $table->string('sku');
            $table->unsignedBigInteger('quantity');
            $table->decimal('unit_price', 10, 2);
            $table->timestamp();
        });
    }

    /**
     */
    public function down(): void
    {
        Schema::dropIfExists('hold_item');
        Schema::dropIfExists('hold_cart_payment');
    }
};
