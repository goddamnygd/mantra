import { router } from '@inertiajs/react';
import { useEffect, useRef } from 'react';

const IDLE_TIMEOUT_MS = 3 * 60 * 1000;
const HEARTBEAT_INTERVAL_MS = 30 * 1000;
const ACTIVE_WINDOW_MS = 30 * 1000;

function getXsrfToken(): string {
    const cookie = document.cookie
        .split('; ')
        .find((item) => item.startsWith('XSRF-TOKEN='));

    return cookie
        ? decodeURIComponent(cookie.substring('XSRF-TOKEN='.length))
        : '';
}

export default function IdleLogout() {
    const lastActivity = useRef(Date.now());

    useEffect(() => {
        let idleTimer: ReturnType<typeof setTimeout>;

        // Use Laravel's normal logout endpoint.
        const logout = () => {
            router.post('/logout', {}, {
                onFinish: () => {
                    window.location.replace('/login');
                },
            });
        };

        const resetTimer = () => {
            lastActivity.current = Date.now();

            window.clearTimeout(idleTimer);

            idleTimer = window.setTimeout(
                logout,
                IDLE_TIMEOUT_MS
            );
        };

        const events = [
            'mousemove',
            'mousedown',
            'keydown',
            'scroll',
            'click',
            'touchstart',
        ] as const;

        events.forEach((event) => {
            window.addEventListener(event, resetTimer, {
                passive: true,
            });
        });

        // Refresh the server activity timestamp only
        // while the user has recently interacted.
        const heartbeatTimer = window.setInterval(async () => {
            if (
                Date.now() - lastActivity.current
                >= ACTIVE_WINDOW_MS
            ) {
                return;
            }

            try {
                const token = getXsrfToken();

                const response = await fetch('/session/heartbeat', {
                    method: 'POST',
                    credentials: 'same-origin',
                    headers: {
                        Accept: 'application/json',
                        'X-Requested-With': 'XMLHttpRequest',
                        ...(token
                            ? { 'X-XSRF-TOKEN': token }
                            : {}),
                    },
                });

                if (!response.ok || response.redirected) {
                    window.location.replace('/login');
                }
            } catch {
                // Don't log out simply because of a temporary
                // network error. The idle timer still runs.
            }
        }, HEARTBEAT_INTERVAL_MS);

        resetTimer();

        return () => {
            window.clearTimeout(idleTimer);
            window.clearInterval(heartbeatTimer);

            events.forEach((event) => {
                window.removeEventListener(event, resetTimer);
            });
        };
    }, []);

    return null;
}