<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->foreignId('role_id')->nullable()->constrained()->restrictOnDelete();
            $table->string('first_name')->nullable();
            $table->string('last_name')->nullable();
            $table->string('company_name')->nullable();
            $table->unsignedBigInteger('tenant_id')->nullable()->index();
            $table->string('company_address')->nullable();
            $table->string('contact_number')->nullable();
            $table->boolean('is_active')->default(true);
            $table->boolean('is_deleted')->default(false);
            $table->dateTime('date_added')->nullable();
            $table->dateTime('date_updated')->nullable();
            $table->foreignId('added_by')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('updated_by')->nullable()->constrained('users')->nullOnDelete();
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropConstrainedForeignId('role_id');
            $table->dropConstrainedForeignId('added_by');
            $table->dropConstrainedForeignId('updated_by');
            $table->dropIndex(['tenant_id']);
            $table->dropColumn([
                'first_name', 'last_name', 'company_name', 'tenant_id',
                'company_address', 'contact_number', 'is_active', 'is_deleted',
                'date_added', 'date_updated',
            ]);
        });
    }
};
