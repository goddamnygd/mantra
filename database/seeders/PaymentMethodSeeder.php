<?php

namespace Database\Seeders;

use App\Models\PaymentMethod;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class PaymentMethodSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        //
        foreach (['Cash', 'GCash', 'Maya', 'Credit Card'] as $name) {
            PaymentMethod::firstOrCreate(['name' => $name], ['is_active' => true]);
        }
    }
}
