// Small summary card: label, tag, value, and note
export function KpiCard({
    label,
    tag,
    value,
    note,
}: {
    label: string;
    tag: string;
    value: string;
    note: string;
}) {
    return (
        <div className="rounded-xl border border-border bg-card p-4 text-card-foreground shadow-sm dark:border-white/5 dark:bg-[#111d35]">
            <div className="flex items-start justify-between gap-2">
                <p className="text-sm text-muted-foreground dark:text-slate-300">
                    {label}
                </p>
                <span className="text-[10px] text-muted-foreground">{tag}</span>
            </div>
            <p className="mt-2 text-3xl font-extrabold tracking-tight">{value}</p>
            <p className="mt-1 text-[11px] text-muted-foreground">{note}</p>
        </div>
    );
}
