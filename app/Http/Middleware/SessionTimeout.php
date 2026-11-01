<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Symfony\Component\HttpFoundation\Response;

class SessionTimeout
{
    /**
     * Handle an incoming request.
     *
     * @param  Closure(Request): (Response)  $next
     */
    private const IDLE_TIMEOUT_SECONDS = 180;
    private const SESSION_KEY = 'last_activity_at';

    public function handle(Request $request, Closure $next): Response
    {
        if (Auth::check()){
            $lastActivity = $request->session()->get('is_Active');

            if ($lastActivity !== null && now()->timestamp - (int) $lastActivity >= self::IDLE_TIMEOUT_SECONDS){
                Auth::logout();

                $request->session()->invalidate();
                $request->session()->regenerateToken();

                return redirect()
                    ->route('login')
                    ->withErrors(
                        ['session' => 'Your session expired due to inactivity' . 'Please log in again.']);
            }
            if (! $request->routeIs('session')) {
                $request->session()->put(self::SESSION_KEY, now()->timestamp);
            }
        }
        return $next($request);
    }
}
