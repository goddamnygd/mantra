<?php

namespace App\Providers;

use Illuminate\Support\ServiceProvider;
use App\Filters\SearchFilter;
use App\Service\AuditLogService;

class AuditLogServiceProvider extends ServiceProvider
{
    /**
     * Register services.
     */
    public function register(): void
    {
        //
        $this->app->tag([SearchFilter::class], 'audit-log-filters');

        $this->app->when(AuditLogService::class)
            ->needs('$filters')
            ->giveTagged('audit-log-filters');
    }

    /**
     * Bootstrap services.
     */
    public function boot(): void
    {
        //
    }
}
