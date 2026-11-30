import type { ReactNode } from 'react';

// Dashboard card with a title, optional note, and optional action
export function Panel({
    title,
    subtitle,
    action,
    children,
    className = '',
}: {
    title: string;
    subtitle?: string;
    action?: ReactNode;
    children: ReactNode;
    className?: string;
}) {
    return (
        <section
            className={`rounded-xl border border-border bg-card p-5 text-card-foreground shadow-sm dark:border-white/5 dark:bg-[#111d35] ${className}`}
        >
            <div className="mb-4 flex items-start justify-between gap-3">
                <div>
                    <h2 className="text-sm font-semibold">{title}</h2>
                    {subtitle && (
                        <p className="mt-0.5 text-xs text-muted-foreground">
                            {subtitle}
                        </p>
                    )}
                </div>
                {action}
            </div>
            {children}
        </section>
    );
}
