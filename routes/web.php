<?php

use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use App\Http\Controllers\SessionController;

Route::inertia('/', 'welcome')->name('home');

// Authenticated users with an active session.
Route::middleware(['auth', 'idle.timeout'])->group(function () {

    // Dashboard: admin and employee.
    Route::inertia('dashboard', 'dashboard')
        ->middleware(['verified', 'role:admin,employee'])
        ->name('dashboard');

    // Pages accessible to both admin and employee.
    Route::middleware(['role:admin,employee'])->group(function () {

        Route::inertia('pos', 'pos/index')
            ->name('pos.index');

        Route::inertia('inventory', 'inventory/index')
            ->name('inventory.index');

        Route::inertia('sales', 'sales/index')
            ->name('sales.index');

        Route::inertia('help', 'help/index')
            ->name('help.index');
    });

    // Admin-only pages.
    Route::middleware(['role:admin'])->group(function () {

        Route::inertia('logs', 'logs/index')
            ->name('logs.index');

        // Add other admin-only pages here.
        // Example: manage business roles.
    });

    // Session endpoint: authenticated users.
    Route::post('/session', SessionController::class)
        ->name('session');
});

require __DIR__.'/settings.php';
