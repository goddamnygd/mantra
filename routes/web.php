<?php

use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::inertia('/', 'welcome')->name('home');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::inertia('dashboard', 'dashboard')->name('dashboard');
});

Route::middleware('auth')->group(function () {
    Route::inertia('pos', 'pos/index')->name('pos.index');
    Route::inertia('inventory', 'inventory/index')->name('inventory.index');
    Route::inertia('logs', 'logs/index')->name('logs.index');
    Route::inertia('sales', 'sales/index')->name('sales.index');
    Route::inertia('help', 'help/index')->name('help.index');
});


require __DIR__.'/settings.php';
