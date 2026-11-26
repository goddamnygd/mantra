<?php

namespace App\Providers;

use App\Filters\SearchFilter;
use App\Models\Inventory;
use App\Observers\InventoryObservers;
use App\Service\AuditLogService;
use App\Service\Payment\CashPaymentHandler;
use App\Service\Payment\GenericPaymentHandler;
use App\Service\Payment\PaymentHandlerResolver;
use Illuminate\Auth\Events\Failed;
use Illuminate\Auth\Events\Login;
use Illuminate\Support\Facades\Event;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\Str;
use Laravel\Fortify\Fortify;
use Carbon\CarbonImmutable;
use Illuminate\Support\Facades\Date;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\ServiceProvider;
use Illuminate\Validation\Rules\Password;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
        $this->app->bind(PaymentHandlerResolver::class, fn ($app) => new PaymentHandlerResolver([
            $app->make(CashPaymentHandler::class),
            $app->make(GenericPaymentHandler::class),
        ]));

        $this->app->tag([SearchFilter::class], 'audit-log-filters');

        $this->app->when(AuditLogService::class)
            ->needs('$filters')
            ->giveTagged('audit-log-filters');
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        $this->configureDefaults();
        // Record failed login attempts.
        Event::listen(Failed::class, function (Failed $event): void {
            $request = request();

            // Only track failed submissions to POST /login.
            if (
                ! $request->isMethod('post') ||
                ! $request->is('login')
            ) {
                return;
            }

            $username = Str::lower(
                (string) $request->input(Fortify::username(), '')
            );

            $baseKey = $username . '|' . $request->ip();

            $attemptKey = 'failed-login-attempts:' . $baseKey;
            $lockoutKey = 'failed-login-lockout:' . $baseKey;

            // Count failures during a 5-minute window.
            RateLimiter::hit($attemptKey, 300);

            // Lock the user/IP combination after 3 failures.
            if (RateLimiter::attempts($attemptKey) >= 3) {
                RateLimiter::clear($attemptKey);
                RateLimiter::hit($lockoutKey, 300);
            }
        });

        // Clear the failed-attempt counter after successful login.
        Event::listen(Login::class, function (Login $event): void {
            $request = request();

            if (
                ! $request->isMethod('post') ||
                ! $request->is('login')
            ) {
                return;
            }

            $username = Str::lower(
                (string) $request->input(Fortify::username(), '')
            );

            $attemptKey = 'failed-login-attempts:'
                . $username . '|' . $request->ip();

            RateLimiter::clear($attemptKey);
        });

        Inventory::observe(InventoryObservers::class);
    }

    /**
     * Configure default behaviors for production-ready applications.
     */
    protected function configureDefaults(): void
    {
        Date::use(CarbonImmutable::class);

        DB::prohibitDestructiveCommands(
            app()->isProduction(),
        );

        Password::defaults(fn (): ?Password => app()->isProduction()
            ? Password::min(12)
                ->mixedCase()
                ->letters()
                ->numbers()
                ->symbols()
                ->uncompromised()
            : null,
        );
    }
}
