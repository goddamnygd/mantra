import { Head } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

type Props = {
    title: string;
    description: string;
    compact?: boolean;
    children?: ReactNode;
};

export default function PagePlaceholder({
    title,
    description,
    compact = false,
    children,
}: Props) {
    return (
        <>
            <Head title={title} />
            <div
                className={cn(
                    'flex flex-1 flex-col gap-6',
                    !compact && 'p-4 md:p-6',
                )}
            >
                <header className="space-y-1">
                    <h1 className="text-xl font-semibold tracking-tight">
                        {title}
                    </h1>
                    <p className="text-muted-foreground text-sm">
                        {description}
                    </p>
                </header>
                <div className="border-sidebar-border rounded-xl border border-dashed p-8">
                    <p className="text-muted-foreground text-sm">
                        Content will appear here.
                    </p>
                </div>
                {children}
            </div>
        </>
    );
}
