import { Head, router } from '@inertiajs/react';
import { Download, Printer } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { index } from '@/routes/reports';

type FilterType = 'user' | 'customer' | null;
type Option = { id: number; name: string };

type Props = {
    filters: {
        type: FilterType;
        id: number | null;
        date_from: string;
        date_to: string;
    };
    users: Option[];
    customers: Option[];
    report: {
        scope: string;
        customer_filter: string;
        date_from: string;
        date_to: string;
        generated_at: string;
        sales_kpis: {
            net_total: number;
            transaction_count: number;
            total_refunds: number;
            refunded_orders: number;
        };
        inventory_kpis: {
            total_value: number;
            total_units: number;
            low_stock: number;
            out_of_stock: number;
        };
        trending: { rank: number; label: string; units: number; total: number }[];
    };
};

type FormState = {
    type: FilterType;
    id: number | null;
    dateFrom: string;
    dateTo: string;
};

const peso = new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP' });
const count = new Intl.NumberFormat('en-PH');

const selectClass =
    'h-9 w-full rounded-md border border-input bg-muted/50 px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50';

/** Only send the filters that are set. */
function toParams(f: FormState): Record<string, string> {
    const params: Record<string, string> = {};
    if (f.type && f.id) {
        params.type = f.type;
        params.id = String(f.id);
    }
    if (f.dateFrom) params.date_from = f.dateFrom;
    if (f.dateTo) params.date_to = f.dateTo;
    return params;
}

/** Type and name must be set together, and the date range must not be reversed. */
function isReady(f: FormState): boolean {
    const pairOk = (f.type === null) === (f.id === null);
    const rangeOk = !f.dateFrom || !f.dateTo || f.dateTo >= f.dateFrom;
    return pairOk && rangeOk;
}

export default function Reports({ filters, users, customers, report }: Props) {
    const [form, setForm] = useState<FormState>({
        type: filters.type,
        id: filters.id,
        dateFrom: filters.date_from,
        dateTo: filters.date_to,
    });

    const people = form.type === 'user' ? users : form.type === 'customer' ? customers : [];
    const ready = isReady(form);
    const rangeInvalid = !!form.dateFrom && !!form.dateTo && form.dateTo < form.dateFrom;

    const apply = (next: FormState) => {
        setForm(next);

        if (!isReady(next)) return;

        router.get(index.url(), toParams(next), {
            preserveState: true,
            preserveScroll: true,
            replace: true,
        });
    };

    const download = () => {
        if (!ready) return;

        const query = new URLSearchParams(toParams(form)).toString();
        window.location.href = `${index.url()}/export${query ? `?${query}` : ''}`;
    };

    const maxSale = Math.max(...report.trending.map((t) => t.total), 1);

    return (
        <>
            <Head title="Reports" />

            {/* Print only the preview card */}
            <style>{`
                @media print {
                    body * { visibility: hidden; }
                    #report-preview, #report-preview * { visibility: visible; }
                    #report-preview { position: absolute; left: 0; top: 0; width: 100%; }
                }
            `}</style>

            <div className="flex flex-col gap-6 p-4">
                {/* Page heading */}
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Reports</h1>
                    <p className="text-muted-foreground">Review Sales and Stocks Reports</p>
                </div>

                {/* Filters */}
                <section className="rounded-xl border bg-card p-6">
                    <h2 className="text-xl font-semibold">Choose User/Customer and Date</h2>
                    <p className="mb-5 text-sm text-muted-foreground">
                        Manage the list of active personnel in the shop
                    </p>

                    <div className="grid gap-5 md:grid-cols-2">
                        <div className="grid gap-2">
                            <Label htmlFor="report-type">Type</Label>
                            <select
                                id="report-type"
                                className={selectClass}
                                value={form.type ?? ''}
                                onChange={(e) =>
                                    apply({
                                        ...form,
                                        type: (e.target.value || null) as FilterType,
                                        id: null,
                                    })
                                }
                            >
                                <option value="">All (Overall Business Summary)</option>
                                <option value="user">User</option>
                                <option value="customer">Customer</option>
                            </select>
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="report-subject">
                                {form.type === 'user' ? 'User' : form.type === 'customer' ? 'Customer' : 'Name'}
                            </Label>
                            <select
                                id="report-subject"
                                className={selectClass}
                                disabled={!form.type}
                                value={form.id ?? ''}
                                onChange={(e) =>
                                    apply({
                                        ...form,
                                        id: e.target.value ? Number(e.target.value) : null,
                                    })
                                }
                            >
                                <option value="">
                                    {form.type ? `Select a ${form.type}…` : 'Select a type first'}
                                </option>
                                {people.map((p) => (
                                    <option key={p.id} value={p.id}>
                                        {p.name}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="date-from">Date (From)</Label>
                            <Input
                                id="date-from"
                                type="date"
                                className="bg-muted/50"
                                value={form.dateFrom}
                                onChange={(e) => apply({ ...form, dateFrom: e.target.value })}
                            />
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="date-to">Date (To)</Label>
                            <Input
                                id="date-to"
                                type="date"
                                className="bg-muted/50"
                                value={form.dateTo}
                                onChange={(e) => apply({ ...form, dateTo: e.target.value })}
                            />
                        </div>
                    </div>

                    {rangeInvalid && (
                        <p className="mt-3 text-sm text-destructive">
                            “To” date must be on or after the “From” date.
                        </p>
                    )}
                    {form.type && !form.id && (
                        <p className="mt-3 text-sm text-muted-foreground">
                            Pick a {form.type} to apply the filter.
                        </p>
                    )}
                </section>

                {/* Preview */}
                <section>
                    <div className="mb-3 flex items-center justify-between">
                        <h2 className="text-xl font-semibold">Preview</h2>

                        <div className="flex items-center gap-2">
                            <Button type="button" variant="outline" size="sm" onClick={download} disabled={!ready}>
                                <Download className="size-4" />
                                Download Excel
                            </Button>
                            <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                aria-label="Print preview"
                                className="text-green-600 hover:text-green-700"
                                onClick={() => window.print()}
                            >
                                <Printer className="size-5" />
                            </Button>
                        </div>
                    </div>

                    <div
                        id="report-preview"
                        className="rounded-xl bg-slate-900 p-6 text-white [-webkit-print-color-adjust:exact] [print-color-adjust:exact]"
                    >
                        <h3 className="text-4xl font-extrabold text-lime-400">Findings</h3>
                        <p className="mt-1 text-sm text-slate-300">{report.scope}</p>
                        <p className="text-xs text-slate-400">
                            {report.date_from.slice(0, 16)} to {report.date_to.slice(0, 16)} · Customer filter:{' '}
                            {report.customer_filter}
                        </p>

                        <hr className="my-5 border-slate-700" />

                        {/* KPIs */}
                        <div className="grid gap-4 md:grid-cols-2">
                            <div>
                                <p className="mb-2 text-xs font-semibold tracking-wide text-slate-400 uppercase">
                                    Sales (filtered period)
                                </p>
                                <div className="grid grid-cols-2 gap-3">
                                    <Kpi label="Sales total (net)" value={peso.format(report.sales_kpis.net_total)} />
                                    <Kpi label="Transactions" value={count.format(report.sales_kpis.transaction_count)} />
                                    <Kpi label="Total refunds" value={peso.format(report.sales_kpis.total_refunds)} />
                                    <Kpi label="Refunded orders" value={count.format(report.sales_kpis.refunded_orders)} />
                                </div>
                            </div>

                            <div>
                                <p className="mb-2 text-xs font-semibold tracking-wide text-slate-400 uppercase">
                                    Inventory (live snapshot)
                                </p>
                                <div className="grid grid-cols-2 gap-3">
                                    <Kpi label="Inventory value" value={peso.format(report.inventory_kpis.total_value)} />
                                    <Kpi label="Supplies (units)" value={count.format(report.inventory_kpis.total_units)} />
                                    <Kpi label="Low stock" value={count.format(report.inventory_kpis.low_stock)} />
                                    <Kpi label="Out of stock" value={count.format(report.inventory_kpis.out_of_stock)} />
                                </div>
                            </div>
                        </div>

                        <hr className="my-5 border-slate-700" />

                        {/* Trending items */}
                        <div className="flex items-baseline justify-between">
                            <h4 className="text-lg font-semibold">Trending Items (Top 10)</h4>
                            <span className="text-lg font-bold text-lime-400">Sales Comparison</span>
                        </div>

                        {report.trending.length === 0 ? (
                            <p className="mt-4 text-sm text-slate-400">No sales found for the selected filters.</p>
                        ) : (
                            <ul className="mt-4 space-y-3">
                                {report.trending.map((item) => (
                                    <li key={item.rank}>
                                        <div className="mb-1 flex items-center justify-between gap-4 text-sm">
                                            <span className="truncate">
                                                <span className="mr-2 font-bold text-lime-400">{item.rank}</span>
                                                {item.label}
                                            </span>
                                            <span className="shrink-0 text-slate-300">
                                                {count.format(item.units)} units · {peso.format(item.total)}
                                            </span>
                                        </div>
                                        <div className="h-2 rounded bg-slate-700">
                                            <div
                                                className="h-2 rounded bg-lime-400"
                                                style={{ width: `${(item.total / maxSale) * 100}%` }}
                                            />
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        )}

                        <p className="mt-6 text-xs text-slate-500">Generated at {report.generated_at.slice(0, 16)}</p>
                    </div>
                </section>
            </div>
        </>
    );
}

function Kpi({ label, value }: { label: string; value: string }) {
    return (
        <div className="rounded-lg border-l-4 border-lime-400 bg-slate-800 px-3 py-2">
            <p className="text-[11px] font-semibold tracking-wide text-slate-400 uppercase">{label}</p>
            <p className="text-xl font-bold">{value}</p>
        </div>
    );
}

Reports.layout = {
    breadcrumbs: [{ title: 'Reports', href: index() }],
};