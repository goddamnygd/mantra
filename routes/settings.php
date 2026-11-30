<?php

use App\Http\Controllers\Settings\ProfileController;
use App\Http\Controllers\Settings\SecurityController;
use Illuminate\Auth\Middleware\RequirePassword;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\RoleManagementController;

Route::middleware(['auth', 'idle.timeout'])->group(function () {
    Route::redirect('settings', '/settings/account-info')->name('settings.index');
    //edited for the account info
    Route::inertia('settings/account-info', 'settings/account-info')->name('settings.account');
    //business role page
    Route::get('settings/business-role', [RoleManagementController::class, 'index'])->name('settings.businessRole');
    Route::post('settings/business-role', [RoleManagementController::class, 'store'])->name('settings.businessRole.store');
    Route::put('settings/business-role/{role}/permissions', [RoleManagementController::class, 'updatePermissions'])->name('settings.businessRole.permissions');
    Route::delete('settings/business-role/{role}', [RoleManagementController::class, 'destroy'])->name('settings.businessRole.destroy');
    Route::put('settings/business-role/users/{user}', [RoleManagementController::class, 'assign'])
        ->name('settings.businessRole.assign');
    //design page
    Route::inertia('settings/design-page', 'settings/design-page')->name('settings.design');
    //notification page
    Route::inertia('settings/notifications', 'settings/notifications')->name('settings.notifications');
    Route::inertia('settings/about-us', 'settings/about-us')->name('settings.about');

    Route::get('settings/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('settings/profile', [ProfileController::class, 'update'])->name('profile.update');
});

Route::middleware(['auth', 'verified', 'idle.timeout'])->group(function () {
    Route::delete('settings/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');
    Route::get('settings/security', [SecurityController::class, 'edit'])
        ->middleware(RequirePassword::class)
        ->name('security.edit');
    Route::put('settings/password', [SecurityController::class, 'update'])
        ->middleware('throttle:6,1')
        ->name('user-password.update');
    Route::inertia('settings/appearance', 'settings/appearance')->name('appearance.edit');
});

Route::get('.well-known/passkey-endpoints', function () {
    return response()->json([
        'enroll' => route('security.edit'),
        'manage' => route('security.edit'),
    ]);
})->name('well-known.passkeys');
