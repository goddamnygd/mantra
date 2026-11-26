import { Head, router } from '@inertiajs/react';
import { Search } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { index } from '@/routes/logs';

type LogRow = {
    id: number;
    action: string;
    datetime: string | null;
    user: { name: string; initials: string; avatar: string | null };
};

type PageLink = { url: string | null; label: string; active: boolean };

type Props = {
    logs: {
        data: LogRow[];
        links: { prev: string | null; next: string | null };
        meta: { total: number; links: PageLink[] };
    };
    filters: { search: string | null };
};

export default function LogsIndex({ logs, filters }: Props) {
    const [search, setSearch] = useState(filters.search ?? '');
    const firstRender = useRef(true);

    // Debounced search: re-request /logs?search=... and keep the typed text.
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

    // meta.links = [Previous, 1, 2, ..., Next]; keep only the page numbers.
    const pages = logs.meta.links.slice(1, -1);

    const go = (url: string | null) => {
        if (url) {
            router.visit(url, { preserveState: true, preserveScroll: true });
        }
    };

    return (
        <>
            <Head title="Logs" />

            <div className="space-y-6 p-6">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Logs</h1>
                    <p className="text-muted-foreground">Review all user actions history</p>
                </div>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0">
                        <div className="space-y-1">
                            <CardTitle className="text-base">Audit Logs</CardTitle>
                            <CardDescription className="text-xs">{logs.meta.total} records to view</CardDescription>
                        </div>

                        <div className="relative w-full max-w-xs">
                            <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                            <Input
                                type="search"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Search specific actions, name, or date"
                                className="pl-9"
                            />
                        </div>
                    </CardHeader>

                    <CardContent>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>USER</TableHead>
                                    <TableHead>ACTION</TableHead>
                                    <TableHead>DATETIME</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {logs.data.map((log) => (
                                    <TableRow key={log.id}>
                                        <TableCell>
                                            <div className="flex items-center gap-3">
                                                <Avatar className="size-8">
                                                    {log.user.avatar && <AvatarImage src={log.user.avatar} alt={log.user.name} />}
                                                    <AvatarFallback>{log.user.initials}</AvatarFallback>
                                                </Avatar>
                                                <span>{log.user.name}</span>
                                            </div>
                                        </TableCell>
                                        <TableCell>{log.action}</TableCell>
                                        <TableCell className="italic">{log.datetime}</TableCell>
                                    </TableRow>
                                ))}

                                {logs.data.length === 0 && (
                                    <TableRow>
                                        <TableCell colSpan={3} className="h-24 text-center text-muted-foreground">
                                            No logs found.
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>

                <nav className="flex items-center justify-center gap-2" aria-label="Pagination">
                    <Button variant="ghost" size="sm" disabled={!logs.links.prev} onClick={() => go(logs.links.prev)}>
                        Previous
                    </Button>

                    {pages.map((page, i) => (
                        <Button
                            key={`${page.label}-${i}`}
                            variant={page.active ? 'default' : 'ghost'}
                            size="sm"
                            disabled={!page.url}
                            onClick={() => go(page.url)}
                        >
                            {page.label}
                        </Button>
                    ))}

                    <Button variant="ghost" size="sm" disabled={!logs.links.next} onClick={() => go(logs.links.next)}>
                        Next
                    </Button>
                </nav>
            </div>
        </>
    );
}