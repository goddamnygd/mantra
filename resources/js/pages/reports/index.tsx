import AppLayout from '@/layouts/app-layout'; // <- adjust to your layout import
import { Head, router } from '@inertiajs/react';
import { Download, Printer } from 'lucide-react';
import { useState } from 'react';

/* ---------- Types (match ReportSheet::toArray + ReportController) ---------- */
type ColType = 'text' | 'int' | 'money' | 'date' | 'day' | 'mixed';
type Column = { key: string; label: string; type: ColType; align?: string; style?: string };
type Trending = { rank: number; item: string; units: number; total: number };
type Kpi = [string, number, 'money' | 'int'];
type Sheet = {
    key: string;
    title: string;
    heading: string | null;
    subtitle: string | null;
    columns: Column[];
    rows: Record<string, any>[];
    row_count: number;
    meta: {
        filters?: [string, string][];
        sales_kpis?: Kpi[];
        inventory_kpis?: Kpi[];
        trending?: Trending[];
    };
};
type Filters = { period: string; from: string | null; to: string | null; customer_id: string | null };
type Props = { filters: Filters; range: string; sheets: Sheet[]; customers: { id: number; name: string }[] };

/* ---------- Report "Type" dropdown => which sheets to show ---------- */
const TYPES: Record<string, { label: string; keys: string[] }> = {
    summary: { label: 'Executive Summary', keys: [] },
    sales: { label: 'Sales Report', keys: ['sales_transactions', 'sales_items'] },
    purchases: { label: 'Purchase Report', keys: ['purchases'] },
    inventory: { label: 'Inventory Report', keys: ['inventory_summary', 'inventory_movements'] },
    activity: { label: 'Activity Report', keys: ['transaction_logs', 'activity_logs'] },
};

const PERIODS = [
    ['daily', 'Today'],
    ['weekly', 'This Week'],
    ['monthly', 'This Month'],
    ['yearly', 'This Year'],
    ['custom', 'Custom Range'],
];

/* ---------- Formatting ---------- */
const peso = new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP' });
function fmt(v: any, type: string): string {
    if (v === null || v === undefined || v === '') return '—';
    switch (type) {
        case 'money': return peso.format(Number(v));
        case 'int': return Number(v).toLocaleString('en-PH');
        case 'date': return new Date(v).toLocaleString('en-PH', { dateStyle: 'medium', timeStyle: 'short' });
        case 'day': return new Date(v).toLocaleDateString('en-PH', { dateStyle: 'medium' });
        default: return String(v);
    }
}
const statusClass = (s: string) => {
    switch (s.toLowerCase()) {
        case 'completed': case 'in stock': case 'received': return 'text-green-700 dark:text-green-400';
        case 'refunded': case 'out of stock': case 'cancelled': return 'text-red-700 dark:text-red-400';
        case 'partially refunded': case 'low stock': return 'text-amber-700 dark:text-amber-400';
        default: return '';
    }
};
const clean = (o: Record<string, any>) =>
    Object.fromEntries(Object.entries(o).filter(([, v]) => v !== null && v !== '' && v !== undefined));

const inputClass =
    'w-full max-w-xs rounded-md border-0 bg-blue-50 px-3 py-2 text-sm text-foreground outline-none ring-1 ring-transparent focus:ring-blue-400 dark:bg-muted';

export default function ReportsIndex({ filters, range, sheets, customers }: Props) {
    const [type, setType] = useState('summary');
    const [state, setState] = useState<Filters>(filters);

    const apply = (next: Filters) => {
        setState(next);
        if (next.period === 'custom' && !(next.from && next.to)) return; // wait for both dates
        router.get('/reports', clean(next), {
            preserveState: true, preserveScroll: true, replace: true,
            only: ['filters', 'range', 'sheets'],
        });
    };

    const summary = sheets.find((s) => s.key === 'summary');
    const visible = sheets.filter((s) => TYPES[type].keys.includes(s.key));
    const exportUrl = '/reports/export?' + new URLSearchParams(clean(state) as Record<string, string>).toString();

    return (
        <AppLayout>
            <Head title="Reports" />
            <style>{`
                @media print {
                    body * { visibility: hidden; }
                    #report-preview, #report-preview * { visibility: visible; }
                    #report-preview { position: absolute; left: 0; top: 0; width: 100%; }
                    #report-preview { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
                }
            `}</style>

            <div className="p-6">
                <h1 className="text-3xl font-extrabold tracking-tight">Reports</h1>
                <p className="text-sm text-muted-foreground">Sales, Purchases &amp; Stocks Reports</p>

                <div className="mt-4 rounded-xl bg-card p-6 shadow-sm">
                    <h2 className="text-lg font-bold">Business Report</h2>
                    <p className="text-sm text-muted-foreground">Review business performance and download it as an Excel file.</p>

                    {/* Filters */}
                    <div className="mt-5 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                        <label className="text-sm font-semibold">
                            Type
                            <select className={`${inputClass} mt-1 block font-normal`} value={type} onChange={(e) => setType(e.target.value)}>
                                {Object.entries(TYPES).map(([k, t]) => <option key={k} value={k}>{t.label}</option>)}
                            </select>
                        </label>

                        <label className="text-sm font-semibold">
                            Date
                            <select className={`${inputClass} mt-1 block font-normal`} value={state.period}
                                onChange={(e) => apply({ ...state, period: e.target.value })}>
                                {PERIODS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                            </select>
                        </label>

                        <label className="text-sm font-semibold">
                            Customer
                            <select className={`${inputClass} mt-1 block font-normal`} value={state.customer_id ?? ''}
                                onChange={(e) => apply({ ...state, customer_id: e.target.value || null })}>
                                <option value="">All Customers</option>
                                {customers.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                            </select>
                        </label>

                        {state.period === 'custom' && (
                            <div className="flex gap-2">
                                <label className="text-sm font-semibold">From
                                    <input type="date" className={`${inputClass} mt-1 block font-normal`} value={state.from ?? ''}
                                        onChange={(e) => apply({ ...state, from: e.target.value })} />
                                </label>
                                <label className="text-sm font-semibold">To
                                    <input type="date" className={`${inputClass} mt-1 block font-normal`} value={state.to ?? ''}
                                        onChange={(e) => apply({ ...state, to: e.target.value })} />
                                </label>
                            </div>
                        )}
                    </div>

                    {/* Preview header */}
                    <div className="mt-8 flex items-center justify-between">
                        <h3 className="text-xl font-bold">Preview</h3>
                        <div className="flex items-center gap-2">
                            <a href={exportUrl}
                               className="inline-flex items-center gap-2 rounded-md bg-green-700 px-3 py-2 text-sm font-semibold text-white hover:bg-green-800">
                                <Download className="size-4" /> Export Excel
                            </a>
                            <button type="button" onClick={() => window.print()} title="Print"
                                className="rounded-md p-2 text-green-700 hover:bg-muted">
                                <Printer className="size-5" />
                            </button>
                        </div>
                    </div>

                    {/* Preview */}
                    <div id="report-preview" className="mt-3 space-y-6">
                        {type === 'summary' && summary && <Dashboard sheet={summary} range={range} />}

                        {type !== 'summary' && visible.map((s) => <SheetTable key={s.key} sheet={s} />)}
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}

/* ---------- Executive summary (dark "findings" panel) ---------- */
function Dashboard({ sheet, range }: { sheet: Sheet; range: string }) {
    const m = sheet.meta;
    const trending = m.trending ?? [];
    const max = Math.max(1, ...trending.map((t) => t.total));

    const KpiRow = ({ title, items }: { title: string; items?: Kpi[] }) => (
        <div>
            <p className="mb-2 text-xs font-bold uppercase tracking-wide text-white/60">{title}</p>
            <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
                {(items ?? []).map(([label, value, type]) => (
                    <div key={label} className="border-l-4 border-lime-400 bg-white/5 px-3 py-2">
                        <p className="text-[11px] font-semibold uppercase text-white/60">{label}</p>
                        <p className="text-xl font-extrabold">{fmt(value, type)}</p>
                    </div>
                ))}
            </div>
        </div>
    );

    return (
        <div className="rounded-lg bg-[#26282d] p-6 text-white">
            <h2 className="text-3xl font-extrabold text-lime-400">Executive Summary</h2>
            <p className="text-xs text-white/60">{range}</p>
            <div className="my-4 h-px bg-white/30" />

            <div className="space-y-5">
                <KpiRow title="Sales Summary (Filtered Period)" items={m.sales_kpis} />
                <KpiRow title="Inventory Summary (Live Store Snapshot)" items={m.inventory_kpis} />
            </div>

            <div className="mt-6">
                <p className="mb-2 text-right text-lg font-bold text-lime-400">Top 10 Trending Items by Sales</p>
                <div className="my-2 h-px bg-white/30" />
                {trending.length === 0 && <p className="py-6 text-center text-sm text-white/60">No sales recorded for the selected period.</p>}
                <div className="space-y-2">
                    {trending.map((t) => (
                        <div key={t.rank} className="grid grid-cols-[1.5rem_minmax(0,14rem)_1fr_7rem] items-center gap-3 text-sm">
                            <span className="font-bold text-white/60">{t.rank}</span>
                            <span className="truncate" title={t.item}>{t.item}</span>
                            <div className="h-4 rounded-sm bg-white/10">
                                <div className="h-4 rounded-sm bg-lime-400" style={{ width: `${(t.total / max) * 100}%` }} />
                            </div>
                            <span className="text-right font-semibold">{fmt(t.total, 'money')}</span>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}

/* ---------- Generic table for every other sheet ---------- */
function SheetTable({ sheet }: { sheet: Sheet }) {
    return (
        <div className="overflow-hidden rounded-lg border">
            <div className="bg-[#1F2A3C] px-4 py-3 text-white">
                <p className="font-bold">{sheet.heading ?? sheet.title.toUpperCase()}</p>
                {sheet.subtitle && <p className="text-xs italic text-white/70">{sheet.subtitle}</p>}
            </div>
            <div className="overflow-x-auto">
                <table className="w-full text-sm">
                    <thead className="bg-[#2F3B4D] text-white">
                        <tr>
                            {sheet.columns.map((c) => (
                                <th key={c.key} className={`px-3 py-2 font-semibold ${c.type === 'money' ? 'text-right' : 'text-center'}`}>{c.label}</th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {sheet.rows.length === 0 && (
                            <tr><td colSpan={sheet.columns.length} className="px-3 py-6 text-center italic text-muted-foreground">No records for the selected period.</td></tr>
                        )}
                        {sheet.rows.map((row, i) => (
                            <tr key={i} className="border-b bg-blue-50/60 dark:bg-muted/40">
                                {sheet.columns.map((c) => {
                                    const align = c.align ?? (c.type === 'money' ? 'right' : ['int', 'date', 'day'].includes(c.type) ? 'center' : 'left');
                                    const v = row[c.key];
                                    return (
                                        <td key={c.key}
                                            className={`px-3 py-2 text-${align} ${c.style === 'bold' ? 'font-bold' : ''} ${c.style === 'status' ? `font-bold ${statusClass(String(v ?? ''))}` : ''}`}>
                                            {fmt(v, c.type)}
                                        </td>
                                    );
                                })}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            {sheet.row_count > sheet.rows.length && (
                <p className="bg-muted px-4 py-2 text-xs text-muted-foreground">
                    Showing the first {sheet.rows.length} of {sheet.row_count.toLocaleString()} rows. The Excel export contains all rows.
                </p>
            )}
        </div>
    );
}