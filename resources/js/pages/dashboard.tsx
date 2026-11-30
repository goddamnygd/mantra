import { Head } from '@inertiajs/react';
import { CategoryPanel } from '@/components/dashboard/category-panel';
import { ItemStatusPanel } from '@/components/dashboard/item-status-panel';
import { KpiCard } from '@/components/dashboard/kpi-card';
import { LowStockPanel } from '@/components/dashboard/low-stock-panel';
import { OrderStatusPanel } from '@/components/dashboard/order-status-panel';
import { RangeFilter } from '@/components/dashboard/range-filter';
import { pesoExact } from '@/lib/inventory-utils';
import { dashboard } from '@/routes';
import type { DashboardPageProps } from '@/types/dashboard';

// "2026-11-30" -> "Nov 30, 2026"
function formatDate(value: string) {
    return new Date(`${value}T00:00:00`).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
    });
}

// Dashboard page
export default function Dashboard({
    filters,
    summary,
    recentReceipts,
    stockAlerts,
    inventory,
    purchaseOrders,
}: DashboardPageProps) {
    const dateRange = `${formatDate(filters.from)} - ${formatDate(filters.to)}`;
    const needReorder = inventory.lowStock + inventory.outOfStock;

    return (
        <>
            <Head title="Dashboard" />

            <div className="flex flex-col gap-6 p-4">
                {/* Page heading and date range */}
                <div>
                    <h1 className="text-3xl font-extrabold tracking-tight">
                        Dashboard
                    </h1>
                    <p className="mt-1 text-sm text-muted-foreground">
                        Monitor stock levels, activity, and inventory health
                    </p>
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                        <span className="rounded-md border border-border px-2 py-1 text-xs text-muted-foreground dark:border-white/10">
                            Sales and orders: {dateRange}
                        </span>
                        {/* The key resets the date inputs when the range changes */}
                        <RangeFilter
                            key={`${filters.from}_${filters.to}`}
                            filters={filters}
                        />
                    </div>
                </div>

                {/* Summary cards (current stock, not affected by the date range) */}
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <KpiCard
                        label="Total Inventory Value"
                        tag="At cost"
                        value={pesoExact.format(inventory.totalValue)}
                        note={`${inventory.totalUnits.toLocaleString('en-PH')} ${inventory.totalUnits === 1 ? 'unit' : 'units'} in stock`}
                    />
                    <KpiCard
                        label="Items Low Stock"
                        tag="Items"
                        value={String(inventory.lowStock)}
                        note="At or below reorder level"
                    />
                    <KpiCard
                        label="Items Out of Stock"
                        tag="Items"
                        value={String(inventory.outOfStock)}
                        note="No units available"
                    />
                    <KpiCard
                        label="Items to Reorder"
                        tag="Low + out"
                        value={String(needReorder)}
                        note="Need restocking now"
                    />
                </div>

                {/* Category chart and low stock alert */}
                <div className="grid gap-4 lg:grid-cols-2">
                    <CategoryPanel categories={summary.categories} />
                    <LowStockPanel items={stockAlerts} total={needReorder} />
                </div>

                {/* Orders and item status */}
                <div className="grid gap-4 lg:grid-cols-2">
                    <OrderStatusPanel
                        subtitle={dateRange}
                        purchase={purchaseOrders}
                        sales={summary}
                    />
                    <ItemStatusPanel
                        bestSellers={summary.products}
                        receipts={recentReceipts}
                        until={formatDate(filters.to)}
                    />
                </div>
            </div>
        </>
    );
}

Dashboard.layout = {
    breadcrumbs: [{ title: 'Dashboard', href: dashboard() }],
};
