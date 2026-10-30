<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\Str;
use Laravel\Fortify\Fortify;
use Symfony\Component\HttpFoundation\Response;

class AttemptsSession
{
    public function handle(Request $request, Closure $next): Response {
        if (!$request->isMethod('post') ||
            !$request->is('login')
        ) {
            return $next($request);
        }

        $username = Str::lower(
            (string) $request->input(
                Fortify::username(),
                ''
            )
        );

        $key = 'failed-login-lockout:'
            . $username . '|' . $request->ip();

        // Check whether this user/IP is locked out.
        if (RateLimiter::tooManyAttempts($key, 1)) {
            $seconds = RateLimiter::availableIn($key);
            $minutes = (int) ceil($seconds / 60);

            return redirect()
                ->route('login')
                ->withErrors([
                    Fortify::username() =>
                        "Too many failed login attempts. "
                        . "Please try again in {$minutes} minutes.",
                ]);
        }
        return $next($request);
    }
}
