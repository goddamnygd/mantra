import { Head, Link, router } from '@inertiajs/react';
import {
    ArrowDownRight,
    ArrowRight,
    ArrowUpRight,
    Banknote,
    CircleAlert,
    Package,
    Receipt,
    ShoppingBasket,
    TrendingUp,
} from 'lucide-react';
import type { ReactNode } from 'react';
import { useEffect, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';
import { dashboard } from '@/routes';
import { index as inventory } from '@/routes/inventory';
import { index as sales } from '@/routes/sales';

type DayPoint = { date: string; label: string; revenue: number };

type Summary = {
    current: DayPoint[];
    previous: DayPoint[];
    revenue: number;
    growth: number;
    transactions: number;
    averageSale: number;
    profit: number;
    payments: { name: string; count: number; color: string }[];
    categories: { name: string; revenue: number }[];
    products: {
        sku: string;
        name: string;
        quantity: number;
        revenue: number;
    }[];
};

type Props = {
    filters: {
        from: string;
        to: string;
        days: number;
        preset: '7' | '30' | 'custom';
        maxDate: string;
    };
    summary: Summary;
    recentReceipts: {
        id: string;
        time: string;
        payment: string;
        items: number;
        amount: number;
    }[];
    stockAlerts: {
        sku: string;
        name: string;
        stock: number;
        reorder: number;
    }[];
    inventory: {
        totalValue: number;
        totalUnits: number;
        outOfStock: number;
        lowStock: number;
    };
    purchaseOrders: { count: number; amount: number };
};

const money = (value: number) =>
    new Intl.NumberFormat('en-PH', {
        style: 'currency',
        currency: 'PHP',
        maximumFractionDigits: 0,
    }).format(value);
const number = (value: number) => new Intl.NumberFormat('en-PH').format(value);
const chartColors = ['#6366f1', '#14b8a6', '#f59e0b'];

const formatDate = (iso: string) =>
    new Date(`${iso}T00:00:00`).toLocaleDateString('en-PH', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
    });

function Panel({
    title,
    description,
    children,
    action,
    className,
}: {
    title: string;
    description: string;
    children: ReactNode;
    action?: ReactNode;
    className?: string;
}) {
    return (
        <section
            className={cn(
                'bg-card min-w-0 rounded-xl border p-5 shadow-xs',
                className,
            )}
        >
            <div className="mb-6 flex items-start justify-between gap-3">
                <div>
                    <h2 className="font-semibold tracking-tight">{title}</h2>
                    <p className="text-muted-foreground mt-1 text-xs">
                        {description}
                    </p>
                </div>
                {action}
            </div>
            {children}
        </section>
    );
}

function RevenueChart({ current, previous }: Pick<Summary, 'current' | 'previous'>) {
    const [selected, setSelected] = useState<number | null>(null);
    const max =
        (Math.ceil(
            Math.max(
                ...current.map((day) => day.revenue),
                ...previous.map((day) => day.revenue),
            ) / 5000,
        ) || 1) * 5000;
    const x = (index: number) =>
        52 + (current.length > 1 ? index / (current.length - 1) : 0.5) * 620;
    const y = (value: number) => 206 - (value / max) * 174;
    const line = (values: typeof current) =>
        values
            .map(
                (day, index) =>
                    `${index === 0 ? 'M' : 'L'}${x(index)},${y(day.revenue)}`,
            )
            .join(' ');
    const active = selected === null ? null : current[selected];
    return (
        <div>
            <div className="mb-2 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs">
                <span className="flex items-center gap-2">
                    <span className="size-2 rounded-full bg-indigo-500" />
                    Selected period
                </span>
                <span className="text-muted-foreground flex items-center gap-2">
                    <span className="w-4 border-t-2 border-dashed border-slate-400" />
                    Previous period
                </span>
            </div>
            <svg
                viewBox="0 0 700 245"
                className="w-full overflow-visible"
                role="img"
                aria-label="Daily sales revenue in Philippine pesos, selected period compared with the previous period"
            >
                <defs>
                    <linearGradient
                        id="revenue-fill"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                    >
                        <stop
                            offset="0%"
                            stopColor="#6366f1"
                            stopOpacity="0.2"
                        />
                        <stop
                            offset="100%"
                            stopColor="#6366f1"
                            stopOpacity="0.01"
                        />
                    </linearGradient>
                </defs>
                {[0, 1, 2, 3].map((tick) => (
                    <g key={tick}>
                        <line
                            x1="52"
                            x2="672"
                            y1={y((max * tick) / 3)}
                            y2={y((max * tick) / 3)}
                            className="stroke-border"
                            strokeDasharray="3 5"
                        />
                        <text
                            x="40"
                            y={y((max * tick) / 3) + 4}
                            textAnchor="end"
                            className="fill-muted-foreground text-[10px]"
                        >
                            ₱{Math.round((max * tick) / 3 / 1000)}k
                        </text>
                    </g>
                ))}
                <path
                    d={`${line(current)} L672,206 L52,206 Z`}
                    fill="url(#revenue-fill)"
                />
                <path
                    d={line(previous)}
                    fill="none"
                    stroke="#94a3b8"
                    strokeWidth="2"
                    strokeDasharray="5 5"
                />
                <path
                    d={line(current)}
                    fill="none"
                    stroke="#6366f1"
                    strokeWidth="3"
                    strokeLinejoin="round"
                />
                {current.map((day, index) => (
                    <g key={day.date}>
                        {(index === 0 ||
                            index === current.length - 1 ||
                            index % Math.ceil(current.length / 6) === 0) && (
                            <text
                                x={x(index)}
                                y="233"
                                textAnchor="middle"
                                className="fill-muted-foreground text-[10px]"
                            >
                                {day.label}
                            </text>
                        )}
                        <circle
                            cx={x(index)}
                            cy={y(day.revenue)}
                            r={selected === index ? 6 : 4}
                            fill="#6366f1"
                            stroke="var(--card)"
                            strokeWidth="2"
                            tabIndex={0}
                            role="button"
                            aria-label={`${day.label}: ${money(day.revenue)}, previous period ${money(previous[index].revenue)}`}
                            onMouseEnter={() => setSelected(index)}
                            onMouseLeave={() => setSelected(null)}
                            onFocus={() => setSelected(index)}
                            onBlur={() => setSelected(null)}
                            onClick={() => setSelected(index)}
                            onKeyDown={(event) => {
                                if (
                                    event.key === 'Enter' ||
                                    event.key === ' '
                                ) {
                                    event.preventDefault();
                                    setSelected(index);
                                }
                            }}
                            className="cursor-pointer focus:outline-indigo-500"
                        />
                    </g>
                ))}
            </svg>
            <p
                className="text-muted-foreground min-h-5 text-xs"
                aria-live="polite"
            >
                {active && selected !== null
                    ? `${active.label}: ${money(active.revenue)} · Previous period: ${money(previous[selected].revenue)}`
                    : 'Hover or focus a point to inspect daily sales.'}
            </p>
        </div>
    );
}

export default function Dashboard({
    filters,
    summary,
    recentReceipts,
    stockAlerts,
    inventory: stock,
    purchaseOrders,
}: Props) {
    const [from, setFrom] = useState(filters.from);
    const [to, setTo] = useState(filters.to);

    useEffect(() => {
        setFrom(filters.from);
        setTo(filters.to);
    }, [filters.from, filters.to]);

    const days = filters.days;

    const visit = (params: Record<string, string | number>) =>
        router.get(dashboard().url, params, {
            preserveScroll: true,
            preserveState: true,
        });

    const applyRange = () => visit({ from, to });
    const rangeInvalid = !from || !to || from > to;

    // avoid divide-by-zero when a range has no sales
    const safeRevenue = summary.revenue || 1;
    const safeTransactions = summary.transactions || 1;

    const target = days * 16000; // TODO: move the target into a settings table
    const targetPercent = Math.min(
        Math.round((summary.revenue / target) * 100),
        100,
    );
    let paymentOffset = 0;
    const metrics = [
        {
            title: 'Sales revenue',
            value: money(summary.revenue),
            detail: `${summary.growth >= 0 ? '+' : ''}${summary.growth.toFixed(1)}% vs. previous ${days} days`,
            icon: Banknote,
            trend: true,
        },
        {
            title: 'Transactions',
            value: number(summary.transactions),
            detail: `${Math.round(summary.transactions / days)} transactions per day`,
            icon: Receipt,
        },
        {
            title: 'Average sale',
            value: money(summary.averageSale),
            detail: 'Sales revenue ÷ transactions',
            icon: ShoppingBasket,
        },
        {
            title: 'Gross profit',
            value: money(summary.profit),
            detail: `${summary.revenue > 0 ? ((summary.profit / summary.revenue) * 100).toFixed(1) : '0.0'}% margin · before expenses`,
            icon: TrendingUp,
        },
        {
            title: 'Inventory value',
            value: money(stock.totalValue),
            detail: `${number(stock.totalUnits)} units · ${stock.lowStock} low · ${stock.outOfStock} out of stock`,
            icon: Package,
        },
        {
            title: 'Purchase orders',
            value: number(purchaseOrders.count),
            detail: `${money(purchaseOrders.amount)} in the selected period`,
            icon: Receipt,
        },
    ];
    return (
        <>
            <Head title="Dashboard" />
            <div className="bg-muted/20 flex flex-1 flex-col gap-6 p-4 md:p-6">
                <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                        <div className="mb-2 flex items-center gap-3">
                            <span className="text-muted-foreground text-xs font-medium tracking-widest uppercase">
                                Point of sale
                            </span>
                        </div>
                        <h1 className="text-2xl font-semibold tracking-tight">
                            Store overview
                        </h1>
                        <p className="text-muted-foreground mt-1 text-sm">
                            {formatDate(filters.from)} –{' '}
                            {formatDate(filters.to)} · All amounts in PHP
                        </p>
                    </div>
                    <div className="flex flex-wrap items-end gap-3">
                        <div
                            className="bg-card inline-flex gap-1 rounded-lg border p-1"
                            role="group"
                            aria-label="Reporting period"
                        >
                            {(['7', '30'] as const).map((period) => (
                                <Button
                                    key={period}
                                    variant={
                                        filters.preset === period
                                            ? 'secondary'
                                            : 'ghost'
                                    }
                                    size="sm"
                                    aria-pressed={filters.preset === period}
                                    onClick={() => visit({ days: period })}
                                >
                                    Last {period} days
                                </Button>
                            ))}
                        </div>
                        <div className="flex items-end gap-2">
                            <div className="grid gap-1">
                                <Label htmlFor="from" className="text-xs">
                                    From
                                </Label>
                                <Input
                                    id="from"
                                    type="date"
                                    value={from}
                                    max={to || filters.maxDate}
                                    onChange={(e) => setFrom(e.target.value)}
                                    className="h-8 w-auto"
                                />
                            </div>
                            <div className="grid gap-1">
                                <Label htmlFor="to" className="text-xs">
                                    To
                                </Label>
                                <Input
                                    id="to"
                                    type="date"
                                    value={to}
                                    min={from}
                                    max={filters.maxDate}
                                    onChange={(e) => setTo(e.target.value)}
                                    className="h-8 w-auto"
                                />
                            </div>
                            <Button
                                size="sm"
                                variant={
                                    filters.preset === 'custom'
                                        ? 'secondary'
                                        : 'default'
                                }
                                disabled={rangeInvalid}
                                onClick={applyRange}
                            >
                                Apply
                            </Button>
                        </div>
                    </div>
                </div>
                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                    {metrics.map((metric) => (
                        <section
                            key={metric.title}
                            className="bg-card rounded-xl border p-5 shadow-xs"
                        >
                            <div className="text-muted-foreground flex items-center justify-between text-sm">
                                <h2>{metric.title}</h2>
                                <metric.icon
                                    className="size-4"
                                    aria-hidden="true"
                                />
                            </div>
                            <p className="mt-3 text-3xl font-semibold tracking-tight tabular-nums">
                                {metric.value}
                            </p>
                            <p
                                className={cn(
                                    'text-muted-foreground mt-2 flex items-center gap-1 text-xs',
                                    metric.trend &&
                                        (summary.growth >= 0
                                            ? 'text-emerald-700 dark:text-emerald-400'
                                            : 'text-rose-700 dark:text-rose-400'),
                                )}
                            >
                                {metric.trend &&
                                    (summary.growth >= 0 ? (
                                        <ArrowUpRight className="size-3.5" />
                                    ) : (
                                        <ArrowDownRight className="size-3.5" />
                                    ))}
                                {metric.detail}
                            </p>
                        </section>
                    ))}
                </div>
                <div className="grid gap-5 xl:grid-cols-3">
                    <Panel
                        title="Sales performance"
                        description={`Daily revenue compared with the previous ${days} days`}
                        className="xl:col-span-2"
                        action={<Badge variant="secondary">Revenue</Badge>}
                    >
                        <RevenueChart
                            key={`${filters.from}-${filters.to}`}
                            current={summary.current}
                            previous={summary.previous}
                        />
                    </Panel>
                    <Panel
                        title="Payment methods"
                        description="Share of transactions in the selected period"
                    >
                        <div className="relative mx-auto size-44">
                            <svg
                                viewBox="0 0 160 160"
                                className="size-full -rotate-90"
                                role="img"
                                aria-label={summary.payments
                                    .map(
                                        (payment) =>
                                            `${payment.name}: ${payment.count} transactions`,
                                    )
                                    .join(', ')}
                            >
                                {summary.payments.map((payment) => {
                                    const percent =
                                        (payment.count / safeTransactions) *
                                        100;
                                    const offset = paymentOffset;
                                    paymentOffset += percent;
                                    return (
                                        <circle
                                            key={payment.name}
                                            cx="80"
                                            cy="80"
                                            r="62"
                                            pathLength="100"
                                            fill="none"
                                            stroke={payment.color}
                                            strokeWidth="19"
                                            strokeDasharray={`${percent} ${100 - percent}`}
                                            strokeDashoffset={-offset}
                                        >
                                            <title>
                                                {payment.name}: {payment.count}{' '}
                                                transactions
                                            </title>
                                        </circle>
                                    );
                                })}
                            </svg>
                            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                                <strong className="text-2xl tabular-nums">
                                    {number(summary.transactions)}
                                </strong>
                                <span className="text-muted-foreground text-xs">
                                    transactions
                                </span>
                            </div>
                        </div>
                        <div className="mt-5 space-y-3">
                            {summary.payments.map((payment) => (
                                <div
                                    key={payment.name}
                                    className="flex items-center gap-2 text-sm"
                                >
                                    <span
                                        className="size-2.5 rounded-full"
                                        style={{
                                            backgroundColor: payment.color,
                                        }}
                                    />
                                    <span>{payment.name}</span>
                                    <span className="text-muted-foreground ml-auto text-xs">
                                        {number(payment.count)}
                                    </span>
                                    <span className="w-12 text-right font-medium tabular-nums">
                                        {(
                                            (payment.count /
                                                safeTransactions) *
                                            100
                                        ).toFixed(1)}
                                        %
                                    </span>
                                </div>
                            ))}
                        </div>
                    </Panel>
                </div>
                <div className="grid gap-5 lg:grid-cols-2 xl:grid-cols-3">
                    <Panel
                        title="Sales by category"
                        description="Revenue contribution for the selected period"
                    >
                        <div className="space-y-6">
                            {summary.categories.map((category, index) => (
                                <div key={category.name}>
                                    <div className="mb-2 flex justify-between gap-2 text-sm">
                                        <span>{category.name}</span>
                                        <span className="font-medium tabular-nums">
                                            {money(category.revenue)}
                                        </span>
                                    </div>
                                    <div
                                        className="bg-muted h-2.5 overflow-hidden rounded-full"
                                        role="meter"
                                        aria-label={`${category.name} share of sales`}
                                        aria-valuenow={Math.round(
                                            (category.revenue / safeRevenue) *
                                                100,
                                        )}
                                        aria-valuemin={0}
                                        aria-valuemax={100}
                                    >
                                        <div
                                            className="h-full rounded-full"
                                            style={{
                                                width: `${(category.revenue / safeRevenue) * 100}%`,
                                                backgroundColor:
                                                    chartColors[index],
                                            }}
                                        />
                                    </div>
                                    <p className="text-muted-foreground mt-1 text-right text-xs">
                                        {(
                                            (category.revenue / safeRevenue) *
                                            100
                                        ).toFixed(1)}
                                        % of sales
                                    </p>
                                </div>
                            ))}
                        </div>
                    </Panel>
                    <Panel
                        title="Best-selling products"
                        description="Ranked by sales revenue"
                    >
                        <ol className="space-y-4">
                            {summary.products
                                .slice(0, 5)
                                .map((product, index) => (
                                    <li
                                        key={product.sku}
                                        className="flex items-center gap-3"
                                    >
                                        <span className="bg-muted text-muted-foreground flex size-7 shrink-0 items-center justify-center rounded-lg text-xs font-medium">
                                            {index + 1}
                                        </span>
                                        <div className="min-w-0 flex-1">
                                            <p className="truncate text-sm font-medium">
                                                {product.name}
                                            </p>
                                            <p className="text-muted-foreground text-xs">
                                                {number(product.quantity)} units
                                                sold
                                            </p>
                                        </div>
                                        <span className="text-sm font-medium tabular-nums">
                                            {money(product.revenue)}
                                        </span>
                                    </li>
                                ))}
                        </ol>
                    </Panel>
                    <Panel
                        title="Sales target"
                        description={`Target for ${days} days`}
                        className="lg:col-span-2 xl:col-span-1"
                    >
                        <div className="flex items-end justify-between">
                            <p className="text-4xl font-semibold tracking-tight">
                                {targetPercent}%
                            </p>
                            <TrendingUp className="mb-1 size-7 text-indigo-500" />
                        </div>
                        <div
                            className="bg-muted my-4 h-3 overflow-hidden rounded-full"
                            role="progressbar"
                            aria-label="Sales target progress"
                            aria-valuenow={targetPercent}
                            aria-valuemin={0}
                            aria-valuemax={100}
                        >
                            <div
                                className="h-full rounded-full bg-indigo-500"
                                style={{ width: `${targetPercent}%` }}
                            />
                        </div>
                        <div className="flex justify-between gap-2 text-sm">
                            <span className="font-medium">
                                {money(summary.revenue)}
                            </span>
                            <span className="text-muted-foreground">
                                of {money(target)}
                            </span>
                        </div>
                        <p className="text-muted-foreground mt-6 text-sm">
                            {summary.revenue >= target
                                ? 'Target achieved for this period.'
                                : `${money(target - summary.revenue)} remaining to reach the target.`}
                        </p>
                    </Panel>
                </div>
                <div className="grid gap-5 xl:grid-cols-3">
                    <Panel
                        title="Recent sales"
                        description={`Latest receipts up to ${formatDate(filters.to)}`}
                        className="xl:col-span-2"
                        action={
                            <Button variant="ghost" size="sm" asChild>
                                <Link href={sales()}>
                                    View sales{' '}
                                    <ArrowRight className="size-3.5" />
                                </Link>
                            </Button>
                        }
                    >
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <caption className="sr-only">
                                    Four most recent sales receipts
                                </caption>
                                <thead className="text-muted-foreground border-b text-xs">
                                    <tr>
                                        <th className="pr-4 pb-3 font-medium">
                                            Receipt
                                        </th>
                                        <th className="pr-4 pb-3 font-medium">
                                            Time
                                        </th>
                                        <th className="pr-4 pb-3 font-medium">
                                            Payment
                                        </th>
                                        <th className="pr-4 pb-3 text-right font-medium">
                                            Items
                                        </th>
                                        <th className="pb-3 text-right font-medium">
                                            Amount
                                        </th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {recentReceipts.map((receipt) => (
                                        <tr
                                            key={receipt.id}
                                            className="border-b last:border-0"
                                        >
                                            <td className="py-3 pr-4 font-medium whitespace-nowrap">
                                                {receipt.id}
                                            </td>
                                            <td className="text-muted-foreground py-3 pr-4 whitespace-nowrap">
                                                {receipt.time}
                                            </td>
                                            <td className="py-3 pr-4">
                                                <Badge variant="secondary">
                                                    {receipt.payment}
                                                </Badge>
                                            </td>
                                            <td className="py-3 pr-4 text-right tabular-nums">
                                                {receipt.items}
                                            </td>
                                            <td className="py-3 text-right font-medium tabular-nums">
                                                {money(receipt.amount)}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </Panel>
                    <Panel
                        title="Stock needs attention"
                        description="Current stock snapshot"
                        action={
                            <CircleAlert className="size-4 text-amber-500" />
                        }
                    >
                        <div className="space-y-4">
                            {stockAlerts.map((product) => (
                                <div key={product.sku} className="flex gap-3">
                                    <div className="bg-muted flex size-9 shrink-0 items-center justify-center rounded-lg">
                                        <Package className="text-muted-foreground size-4" />
                                    </div>
                                    <div className="min-w-0 flex-1">
                                        <div className="flex flex-wrap justify-between gap-1">
                                            <p className="text-sm font-medium">
                                                {product.name}
                                            </p>
                                            <span
                                                className={cn(
                                                    'text-xs font-medium',
                                                    product.stock === 0
                                                        ? 'text-rose-700 dark:text-rose-400'
                                                        : 'text-amber-700 dark:text-amber-400',
                                                )}
                                            >
                                                {product.stock === 0
                                                    ? 'Out of stock'
                                                    : `${product.stock} left`}
                                            </span>
                                        </div>
                                        <p className="text-muted-foreground mt-1 text-xs">
                                            Reorder level: {product.reorder}{' '}
                                            units
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                        <Button
                            variant="outline"
                            className="mt-6 w-full"
                            asChild
                        >
                            <Link href={inventory()}>
                                View inventory{' '}
                                <ArrowRight className="size-3.5" />
                            </Link>
                        </Button>
                    </Panel>
                </div>
            </div>
        </>
    );
}

Dashboard.layout = { breadcrumbs: [{ title: 'Dashboard', href: dashboard() }] };