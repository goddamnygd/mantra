<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\SessionController;
use App\Http\Controllers\InventoriesController;
use App\Http\Controllers\NotificationController;
use App\Http\Controllers\dashboardController;
use App\Http\Controllers\POSController;
use App\Http\Controllers\saleController;
use App\Http\Controllers\auditLogController;
use App\Http\Controllers\ReportsController;

Route::inertia('/', 'welcome')->name('home');

//session 3mins
Route::middleware(['auth', 'idle.timeout'])->group(function () {

    //Dashboard Page
    Route::get('dashboard', [dashboardController::class, 'index'])
        ->middleware(['verified', 'role:admin,employee'])
        ->name('dashboard');

    Route::middleware(['role:admin,employee'])->group(function () {

        // POS page
        Route::prefix('pos')->name('pos.')->group(function () {
            Route::get('/', [POSController::class, 'index'])->name('index');

            Route::post('/cart/items', [POSController::class, 'addItem'])->name('cart.items.store');
            Route::patch('/cart/items/{item}', [POSController::class, 'updateItem'])->name('cart.items.update');
            Route::delete('/cart/items/{item}', [POSController::class, 'removeItem'])->name('cart.items.destroy');

            Route::post('/cart/customer', [POSController::class, 'selectCustomer'])->name('cart.customer');
            Route::post('/cart/hold', [POSController::class, 'hold'])->name('cart.hold');
            Route::post('/cart/{cart}/resume', [POSController::class, 'resume'])->name('cart.resume');
            Route::delete('/cart', [POSController::class, 'cancel'])->name('cart.cancel');

            Route::post('/checkout', [POSController::class, 'checkout'])->name('checkout');
        });

        // Inventory page
        Route::get('inventory', [InventoriesController::class, 'index'])
            ->name('inventory.index');
        Route::post('inventory', [InventoriesController::class, 'store'])
            ->name('inventory.store');
        Route::post('inventory/{inventory}/restock', [InventoriesController::class, 'restock'])
            ->name('inventory.restock');

        //sales page
        Route::prefix('sales')->name('sales.')->group(function (){
            Route::get('/', [saleController::class, 'index'])->name('index');
            Route::get('/{transaction}/refund', [saleController::class, 'show'])->name('show');
            Route::post('/{transaction}/refund', [saleController::class, 'refund'])->name('refund');
        });
        //reports page
        Route::prefix('reports')->name('reports.')->group(function () {
            Route::get('/', [ReportsController::class, 'index'])->name('index');
            Route::get('/export', [ReportsController::class, 'export'])->name('export');
        });
        //help page
        Route::inertia('help', 'help/index')->name('help.index');

        // Bell icon notifications
        Route::post('notifications/read-all', [NotificationController::class, 'markAllAsRead'])
            ->name('notifications.read-all');
        Route::post('notifications/{id}/read', [NotificationController::class, 'markAsRead'])
            ->name('notifications.read');
    });

    // Admin-only pages.
    Route::middleware(['role:admin'])->group(function () {
        Route::get('logs', [auditLogController::class, 'index'])->name('logs.index');
    });

    // Session endpoint: authenticated users.
    Route::post('/session/heartbeat', SessionController::class)
        ->name('session.heartbeat');
});

require __DIR__.'/settings.php';
