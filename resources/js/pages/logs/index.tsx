import { Head, router, usePage } from '@inertiajs/react';
import { Search } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { UserAvatar } from '@/components/user-avatar';
import { cn } from '@/lib/utils';
import { index } from '@/routes/logs';

// One row from AuditLogResource
type LogRow = {
    id: number;
    action: string;
    datetime: string | null; // d-m-Y H:i
    user: { name: string; initials: string; avatar: string | null };
};

type Props = {
    logs: {
        data: LogRow[];
        meta: { total: number; current_page: number; last_page: number };
    };
    filters: { search: string | null };
};

// Up to three page numbers around the current page
function pageWindow(current: number, last: number) {
    const size = Math.min(3, last);
    const start = Math.max(1, Math.min(current - 1, last - size + 1));

    return Array.from({ length: size }, (_, i) => start + i);
}

const pageButton =
    'h-[3.125rem] rounded-xl text-[1.0625rem] font-bold shadow-sm transition-colors disabled:cursor-not-allowed disabled:opacity-50 dark:shadow-none';
const idleButton =
    'bg-card text-foreground enabled:hover:bg-[#d6e6ff] dark:enabled:hover:bg-[#17294a]';

// Audit logs page
export default function LogsIndex({ logs, filters }: Props) {
    const { auth } = usePage().props;
    const [search, setSearch] = useState(filters.search ?? '');
    const firstRender = useRef(true);
    const { total, current_page: current, last_page: last } = logs.meta;

    // Search on the server 300ms after typing stops
    useEffect(() => {
        if (firstRender.current) {
            firstRender.current = false;

            return;
        }

        const timer = setTimeout(() => {
            router.get(index.url(), search ? { search } : {}, {
                preserveState: true,
                preserveScroll: true,
                replace: true,
            });
        }, 300);

        return () => clearTimeout(timer);
    }, [search]);

    const goTo = (page: number) => {
        router.get(
            index.url(),
            { ...(filters.search ? { search: filters.search } : {}), page },
            { preserveState: true, preserveScroll: true },
        );
    };

    return (
        <>
            <Head title="Logs" />

            <div className="px-4 py-6 lg:px-9 lg:py-10">
                <h1 className="text-4xl font-bold tracking-tight lg:text-[3.375rem] lg:leading-[1.1]">
                    Logs
                </h1>
                <p className="mt-2 text-base text-[#66758f] lg:text-[1.375rem] dark:text-[#8c9ab5]">
                    Check the user activity log history
                </p>

                <section className="mt-8 overflow-hidden rounded-xl bg-card shadow-md shadow-slate-300/50 lg:mt-11 dark:shadow-none">
                    {/* Card title and search */}
                    <div className="flex min-h-16 flex-wrap items-center justify-between gap-3 px-6 py-2.5">
                        <div>
                            <h2 className="text-[1.1875rem] leading-6 font-bold">
                                Audit Logs
                            </h2>
                            <p className="text-xs text-[#66758f] dark:text-[#8c9ab5]">
                                {total} {total === 1 ? 'record' : 'records'} to view
                            </p>
                        </div>

                        <label className="flex h-[2.625rem] w-full items-center gap-2.5 rounded-xl bg-[#eaf1fa] px-5 focus-within:ring-2 focus-within:ring-[#155dfc] sm:w-[22.25rem] dark:bg-[#0b1628]">
                            <Search className="size-5 shrink-0 text-[#4a5875] dark:text-[#8c9ab5]" />
                            <input
                                type="search"
                                value={search}
                                maxLength={100}
                                onChange={(e) => setSearch(e.target.value)}
                                aria-label="Search logs"
                                title="Search by action, name, or date (DD-MM-YYYY)"
                                placeholder="Search specific actions, name, or date"
                                className="w-full min-w-0 bg-transparent text-[0.9375rem] outline-none placeholder:text-[#7a89a6] dark:placeholder:text-[#5d6d8c]"
                            />
                        </label>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[40rem] table-fixed text-left">
                            <colgroup>
                                <col className="w-[35.5%]" />
                                <col className="w-[33.5%]" />
                                <col />
                            </colgroup>
                            <thead className="bg-[#f6f8fa] text-[0.9375rem] text-[#4a86d6] dark:bg-[#0b1628] dark:text-[#3f5f8f]">
                                <tr className="h-[3.5625rem]">
                                    <th className="px-6 font-semibold">USER</th>
                                    <th className="px-3 font-semibold">ACTION</th>
                                    <th className="px-3 font-semibold">DATETIME</th>
                                </tr>
                            </thead>
                            <tbody className="text-base">
                                {logs.data.map((log) => (
                                    <tr
                                        key={log.id}
                                        className="h-16 border-t border-[#f0f3f8] first:border-t-0 dark:border-[#17294a]"
                                    >
                                        <td className="px-6">
                                            <div className="flex items-center gap-3">
                                                <UserAvatar
                                                    initials={log.user.initials}
                                                    image={log.user.avatar}
                                                    // Your own entries are blue, other users yellow
                                                    tone={
                                                        log.user.name === auth.user?.name
                                                            ? 'blue'
                                                            : 'yellow'
                                                    }
                                                />
                                                <span className="truncate font-medium">
                                                    {log.user.name}
                                                </span>
                                            </div>
                                        </td>
                                        <td className="truncate px-3 font-medium">
                                            {log.action}
                                        </td>
                                        <td className="px-3 italic">
                                            {log.datetime ?? '—'}
                                        </td>
                                    </tr>
                                ))}

                                {logs.data.length === 0 && (
                                    <tr className="h-24">
                                        <td
                                            colSpan={3}
                                            className="text-center text-muted-foreground"
                                        >
                                            No logs found.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </section>

                <nav
                    className="mt-8 flex flex-wrap items-center justify-center gap-[0.9375rem]"
                    aria-label="Pagination"
                >
                    <button
                        type="button"
                        className={cn(pageButton, idleButton, 'w-[7.4375rem]')}
                        disabled={current <= 1}
                        onClick={() => goTo(Math.min(current - 1, last))}
                    >
                        Previous
                    </button>

                    {pageWindow(current, last).map((page) => (
                        <button
                            key={page}
                            type="button"
                            aria-current={page === current ? 'page' : undefined}
                            className={cn(
                                pageButton,
                                'min-w-[3.125rem] px-2',
                                page === current
                                    ? 'bg-[#a9ccff] text-[#155dfc] dark:bg-[#155dfc] dark:text-white'
                                    : idleButton,
                            )}
                            onClick={() => goTo(page)}
                        >
                            {page}
                        </button>
                    ))}

                    <button
                        type="button"
                        className={cn(pageButton, idleButton, 'w-[7.4375rem]')}
                        disabled={current >= last}
                        onClick={() => goTo(current + 1)}
                    >
                        Next
                    </button>
                </nav>
            </div>
        </>
    );
}

LogsIndex.layout = {
    breadcrumbs: [{ title: 'Logs', href: index() }],
};
