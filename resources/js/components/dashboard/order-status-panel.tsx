import { Donut } from '@/components/dashboard/donut';
import { Panel } from '@/components/dashboard/panel';
import { pesoExact } from '@/lib/inventory-utils';
import type { DashboardPageProps, SalesSummary } from '@/types/dashboard';

// One label and value line
function Row({ label, value }: { label: string; value: string }) {
    return (
        <div className="flex justify-between gap-3 text-xs">
            <dt className="text-muted-foreground">{label}</dt>
            <dd className="font-semibold">{value}</dd>
        </div>
    );
}

// Purchase orders and sales for the selected range
export function OrderStatusPanel({
    subtitle,
    purchase,
    sales,
}: {
    subtitle: string;
    purchase: DashboardPageProps['purchaseOrders'];
    sales: SalesSummary;
}) {
    const payments = sales.payments.reduce((sum, p) => sum + p.count, 0);

    return (
        <Panel title="Orders and Sales" subtitle={subtitle}>
            <div className="flex flex-col gap-6 sm:flex-row">
                {/* Purchase orders (created by restocking) */}
                <div className="flex-1">
                    <p className="mb-3 text-xs font-semibold">Purchase Orders</p>
                    <p className="text-3xl font-extrabold tracking-tight">
                        {purchase.count}
                    </p>
                    <p className="mb-4 text-[11px] text-muted-foreground">
                        {purchase.count === 1 ? 'order' : 'orders'}
                    </p>
                    <dl className="grid gap-1.5">
                        <Row
                            label="Total spent"
                            value={pesoExact.format(purchase.amount)}
                        />
                    </dl>
                </div>

                <div className="hidden w-px bg-border sm:block dark:bg-white/10" />

                {/* Sales */}
                <div className="flex-1">
                    <p className="mb-3 text-xs font-semibold">Sales</p>
                    <dl className="grid gap-1.5">
                        <Row label="Revenue" value={pesoExact.format(sales.revenue)} />
                        <Row
                            label="Estimated profit"
                            value={pesoExact.format(sales.profit)}
                        />
                        <Row label="Transactions" value={String(sales.transactions)} />
                        <Row
                            label="Average sale"
                            value={pesoExact.format(sales.averageSale)}
                        />
                    </dl>

                    {/* Payment methods used */}
                    {sales.payments.length === 0 ? (
                        <p className="mt-4 text-[11px] text-muted-foreground">
                            No payments in this date range.
                        </p>
                    ) : (
                        <div className="mt-4 flex flex-wrap items-center gap-4">
                            <Donut
                                size={120}
                                slices={sales.payments.map((p) => ({
                                    label: p.name,
                                    value: p.count,
                                    color: p.color,
                                }))}
                                centerTop={String(payments)}
                                centerBottom="payments"
                            />
                            <ul className="grid gap-1.5 text-xs">
                                {sales.payments.map((p) => (
                                    <li key={p.name} className="flex items-center gap-2">
                                        <span
                                            className="h-2.5 w-2.5 rounded-full"
                                            style={{ backgroundColor: p.color }}
                                        />
                                        <span>{p.name}</span>
                                        <span className="font-semibold">{p.count}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}
                </div>
            </div>
        </Panel>
    );
}
