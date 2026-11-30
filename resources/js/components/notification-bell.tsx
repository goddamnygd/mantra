import { Link, router, usePage } from '@inertiajs/react';
import { AlertTriangle, Bell, CheckCheck, PackageX } from 'lucide-react';
import { useEffect } from 'react';

import {
    markAllAsRead,
    markAsRead,
} from '@/actions/App/Http/Controllers/NotificationController';
import { Button } from '@/components/ui/button';
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from '@/components/ui/popover';
import { index } from '@/routes/inventory';
import type { VisitOptions } from '@inertiajs/core';

/* ----------------------------- Types ----------------------------- */

type StockNotification = {
    id: string;
    message: string;
    status: 'low_stock' | 'out_of_stock';
    created_at: string;
};

type SharedNotifications = {
    unread_count: number;
    items: StockNotification[];
} | null;

/* ---------------------------- Helpers ---------------------------- */

const REFRESH_MS = 30_000;

// Only re-fetch the shared `notifications` prop, not the whole page
const partial: VisitOptions = {
    only: ['notifications'],
    preserveScroll: true,
    preserveState: true,
} as const;

function StatusIcon({ status }: { status: StockNotification['status'] }) {
    if (status === 'out_of_stock') {
        return (
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-red-100 text-red-700 dark:bg-red-600 dark:text-white">
                <PackageX className="h-4 w-4" />
            </div>
        );
    }

    return (
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-yellow-100 text-yellow-800 dark:bg-yellow-500 dark:text-black">
            <AlertTriangle className="h-4 w-4" />
        </div>
    );
}

/* ----------------------------- Bell ----------------------------- */

export function NotificationBell() {
    const { notifications } = usePage<{ notifications: SharedNotifications }>()
        .props;

    // Poll quietly while the tab is visible so new alerts show up on their own
    useEffect(() => {
        const timer = setInterval(() => {
            if (document.visibilityState === 'visible') {
                router.reload({ only: ['notifications'] });
            }
        }, REFRESH_MS);

        return () => clearInterval(timer);
    }, []);

    // Not logged in
    if (!notifications) {
        return null;
    }

    const { unread_count, items } = notifications;

    function read(id: string) {
        router.post(markAsRead.url({ id }), {}, partial);
    }

    function readAll() {
        router.post(markAllAsRead.url(), {}, partial);
    }

    return (
        <Popover
            onOpenChange={(open) => {
                // Fetch the latest alerts every time the bell is opened
                if (open) {
                    router.reload({ only: ['notifications'] });
                }
            }}
        >
            <PopoverTrigger asChild>
                <button
                    type="button"
                    className="relative flex size-[3.75rem] shrink-0 items-center justify-center rounded-2xl bg-[#f6f8fa] text-[#0b1230] outline-none focus-visible:ring-2 focus-visible:ring-[#155dfc] dark:bg-[#0b1628] dark:text-white"
                    aria-label={`Notifications${
                        unread_count > 0 ? `, ${unread_count} unread` : ''
                    }`}
                >
                    <Bell className="size-8" />
                    {unread_count > 0 && (
                        <span className="absolute top-3 right-3 size-3 rounded-full bg-[#155dfc]" />
                    )}
                </button>
            </PopoverTrigger>

            <PopoverContent
                align="end"
                className="w-80 p-0 dark:border-white/5 dark:bg-[#0d1a30]"
            >
                {/* Header */}
                <div className="flex items-center justify-between p-4 dark:bg-[#111d35]">
                    <div>
                        <h2 className="text-sm font-semibold">Notifications</h2>
                        <p className="text-xs text-muted-foreground">
                            {unread_count} unread
                        </p>
                    </div>
                    {unread_count > 0 && (
                        <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            className="h-7 gap-1 text-xs"
                            onClick={readAll}
                        >
                            <CheckCheck className="h-3.5 w-3.5" />
                            Mark all read
                        </Button>
                    )}
                </div>

                {/* List */}
                <div className="max-h-80 overflow-y-auto">
                    {items.length === 0 && (
                        <p className="px-4 py-10 text-center text-sm text-muted-foreground">
                            You're all caught up.
                        </p>
                    )}

                    {items.map((n) => (
                        <button
                            key={n.id}
                            type="button"
                            onClick={() => read(n.id)}
                            title="Mark as read"
                            className="flex w-full items-start gap-3 border-t border-border px-4 py-3 text-left transition-colors hover:bg-muted dark:border-white/5 dark:hover:bg-[#111d35]"
                        >
                            <StatusIcon status={n.status} />
                            <div className="min-w-0 flex-1">
                                <p className="text-sm">{n.message}</p>
                                <p className="mt-0.5 text-xs text-muted-foreground dark:text-slate-300">
                                    {n.created_at}
                                </p>
                            </div>
                            <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-blue-600 dark:bg-[#2f6bff]" />
                        </button>
                    ))}
                </div>

                {/* Footer */}
                <div className="border-t border-border p-2 dark:border-white/5">
                    <Button
                        asChild
                        variant="ghost"
                        size="sm"
                        className="w-full text-xs"
                    >
                        <Link href={index().url}>View inventory</Link>
                    </Button>
                </div>
            </PopoverContent>
        </Popover>
    );
}