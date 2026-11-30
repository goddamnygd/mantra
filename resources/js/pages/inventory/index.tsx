import { Head, Link, router } from '@inertiajs/react';
import {
    Bell,
    ChevronDown,
    Info,
    Package,
    Plus,
    Search,
    TrendingDown,
    Truck,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { AddItemModal } from '@/components/inventory/add-item-modal';
import { ItemDetailsModal } from '@/components/inventory/item-details-modal';
import { RestockModal } from '@/components/inventory/restock-modal';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { peso, statusRank, statusStyles } from '@/lib/inventory-utils';
import { index } from '@/routes/inventory';
import type { InventoryItem, InventoryPageProps } from '@/types/inventory';

// Sorting types
type SortKey =
    | 'sku'
    | 'name'
    | 'category'
    | 'quantity'
    | 'date_added'
    | 'status';
type SortState = { key: SortKey; dir: 'asc' | 'desc' } | null;

// Value of an item used for sorting by a column
function sortValue(item: InventoryItem, key: SortKey): string | number {
    switch (key) {
        case 'quantity':
            return item.quantity;
        case 'status':
            return statusRank[item.stock_status];
        case 'date_added': {
            const time = Date.parse(item.date_added ?? '');

            return Number.isNaN(time) ? 0 : time;
        }
        default:
            return item[key] ?? '';
    }
}

// Summary card (icon, label, value, caption)
function StatCard({
    icon,
    tileClassName,
    label,
    value,
    caption,
    captionClassName = 'text-blue-600 dark:text-[#2f6bff]',
}: {
    icon: ReactNode;
    tileClassName: string;
    label: string;
    value: string;
    caption: string;
    captionClassName?: string;
}) {
    return (
        <div className="rounded-xl border border-border bg-card p-5 text-card-foreground shadow-sm dark:border-white/5 dark:bg-[#111d35]">
            <div
                className={`mb-4 flex h-10 w-10 items-center justify-center rounded-lg ${tileClassName}`}
            >
                {icon}
            </div>
            <p className="text-sm text-muted-foreground dark:text-slate-300">
                {label}
            </p>
            <p className="mt-1 text-3xl font-extrabold tracking-tight">
                {value}
            </p>
            <p className={`mt-2 text-xs font-semibold ${captionClassName}`}>
                {caption}
            </p>
        </div>
    );
}

// Table header cell that sorts when clicked
function SortableTh({
    label,
    sortKey,
    sort,
    onSort,
}: {
    label: string;
    sortKey: SortKey;
    sort: SortState;
    onSort: (key: SortKey) => void;
}) {
    const descending = sort?.key === sortKey && sort.dir === 'desc';

    return (
        <th className="px-3 py-3">
            <button
                type="button"
                onClick={() => onSort(sortKey)}
                className="inline-flex items-center gap-1 uppercase"
            >
                {label}
                <ChevronDown
                    className={`h-3.5 w-3.5 transition-transform ${descending ? 'rotate-180' : ''}`}
                />
            </button>
        </th>
    );
}

const selectClass =
    'h-9 rounded-full border border-input bg-transparent px-3 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 dark:border-transparent dark:bg-[#0b162b]';

// Inventory page
export default function InventoryIndex({
    inventories,
    summary,
    filters,
    categories,
    suppliers,
}: InventoryPageProps) {
    // Filters live on the server (search, category, status); they reload the page data
    const [search, setSearch] = useState(filters.search ?? '');
    const [status, setStatus] = useState(filters.status ?? '');
    const [categoryId, setCategoryId] = useState(filters.category_id ?? '');

    // Sorting only reorders the rows on the current page
    const [sort, setSort] = useState<SortState>(null);

    // Open dialogs (stored as ids so they always show the latest data)
    const [addOpen, setAddOpen] = useState(false);
    const [detailsId, setDetailsId] = useState<InventoryItem['id'] | null>(null);
    const [restockId, setRestockId] = useState<InventoryItem['id'] | null>(null);

    const items = inventories.data;
    const pageLinks = inventories.meta.links;
    const detailsItem = items.find((i) => i.id === detailsId) ?? null;
    const restockItem = items.find((i) => i.id === restockId) ?? null;
    const hasFilters = Boolean(search || status || categoryId);

    // Reload with the chosen filters (waits 300ms after typing, skips the first render)
    const firstRender = useRef(true);

    useEffect(() => {
        if (firstRender.current) {
            firstRender.current = false;

            return;
        }

        const timer = setTimeout(() => {
            const params: Record<string, string> = {};

            if (search) {
                params.search = search;
            }

            if (status) {
                params.status = status;
            }

            if (categoryId) {
                params.category_id = categoryId;
            }

            router.get(index().url, params, {
                preserveState: true,
                preserveScroll: true,
                replace: true,
            });
        }, 300);

        return () => clearTimeout(timer);
    }, [search, status, categoryId]);

    // Rows of the current page after sorting
    const rows = useMemo(() => {
        const sorted = [...items];

        if (sort) {
            sorted.sort((a, b) => {
                const av = sortValue(a, sort.key);
                const bv = sortValue(b, sort.key);
                const result =
                    typeof av === 'number' && typeof bv === 'number'
                        ? av - bv
                        : String(av).localeCompare(String(bv));

                return sort.dir === 'asc' ? result : -result;
            });
        }

        return sorted;
    }, [items, sort]);

    // Sort by a column (click again to reverse)
    function toggleSort(key: SortKey) {
        setSort((current) =>
            current?.key === key
                ? { key, dir: current.dir === 'asc' ? 'desc' : 'asc' }
                : { key, dir: 'asc' },
        );
    }

    // Button styles
    const actionButtonClass =
        'bg-blue-100 text-blue-700 hover:bg-blue-200 dark:bg-[#0b4fff] dark:text-white dark:hover:bg-[#2f6bff]';

    const searchClass =
        'rounded-full pl-9 dark:border-transparent dark:bg-[#0b162b]';

    const linkButtonClass = 'font-semibold underline underline-offset-2';

    return (
        <>
            <Head title="Inventory" />

            <div className="flex flex-col gap-6 p-4">
                {/* Page heading */}
                <div>
                    <h1 className="text-3xl font-extrabold tracking-tight">
                        Inventory
                    </h1>
                    <p className="mt-1 text-sm text-muted-foreground">
                        Manage your items and supplies
                    </p>
                </div>

                {/* Stock alert banner (counts come from the backend summary) */}
                {summary.low_stock > 0 && (
                    <div
                        role="alert"
                        className="flex items-start gap-3 rounded-xl border border-yellow-300 bg-yellow-50 p-4 text-sm text-yellow-900 dark:border-yellow-500/30 dark:bg-yellow-500/10 dark:text-yellow-200"
                    >
                        <Bell className="mt-0.5 h-4 w-4 shrink-0" />
                        <div>
                            <p className="font-semibold">Stock alert</p>
                            <p>
                                {summary.low_stock}{' '}
                                {summary.low_stock === 1 ? 'item is' : 'items are'}{' '}
                                low or out of stock.{' '}
                                <button
                                    type="button"
                                    className={linkButtonClass}
                                    onClick={() => setStatus('low_stock')}
                                >
                                    View low stock
                                </button>
                                {' · '}
                                <button
                                    type="button"
                                    className={linkButtonClass}
                                    onClick={() => setStatus('out_of_stock')}
                                >
                                    View out of stock
                                </button>
                            </p>
                        </div>
                    </div>
                )}

                {/* Summary cards */}
                <div className="grid gap-4 sm:grid-cols-3">
                    <StatCard
                        icon={<span className="text-xl font-bold">₱</span>}
                        tileClassName="bg-green-100 text-green-700 dark:bg-green-600 dark:text-white"
                        label="Total Inventory Value"
                        value={peso.format(summary.total_value)}
                        caption="Quantity × cost, all items"
                    />
                    <StatCard
                        icon={<Package className="h-5 w-5" />}
                        tileClassName="bg-red-100 text-red-700 dark:bg-red-600 dark:text-white"
                        label="Total Supplies"
                        value={`${summary.total_supplies.toLocaleString('en-PH')} ${summary.total_supplies === 1 ? 'Unit' : 'Units'}`}
                        caption="In stock across all items"
                    />
                    <StatCard
                        icon={<TrendingDown className="h-5 w-5" />}
                        tileClassName="bg-yellow-100 text-yellow-700 dark:bg-yellow-400 dark:text-slate-900"
                        label="Low Stock Total"
                        value={`${summary.low_stock.toLocaleString('en-PH')} ${summary.low_stock === 1 ? 'Item' : 'Items'}`}
                        caption="Low or out of stock"
                        captionClassName="text-blue-600 dark:text-red-500"
                    />
                </div>

                {/* Items table */}
                <div className="overflow-hidden rounded-xl border border-border bg-card text-card-foreground shadow-sm dark:border-white/5 dark:bg-[#0d1a30]">
                    {/* Table toolbar: title, filters, add item */}
                    <div className="flex flex-wrap items-center justify-between gap-3 p-4 dark:bg-[#111d35]">
                        <div>
                            <h2 className="text-sm font-semibold">All Items</h2>
                            <p className="text-xs text-muted-foreground">
                                {inventories.meta.total}{' '}
                                {hasFilters ? 'Items Found' : 'Item Total'}
                            </p>
                        </div>

                        <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
                            {/* Search box */}
                            <div className="relative min-w-0 flex-1 sm:w-64 sm:flex-none">
                                <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                                <Input
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder="Search products, SKU..."
                                    className={searchClass}
                                />
                            </div>

                            {/* Category and status filters */}
                            <select
                                className={selectClass}
                                value={categoryId}
                                onChange={(e) => setCategoryId(e.target.value)}
                                aria-label="Filter by category"
                            >
                                <option value="">All categories</option>
                                {categories.map((c) => (
                                    <option key={c.id} value={c.id}>
                                        {c.name}
                                    </option>
                                ))}
                            </select>
                            <select
                                className={selectClass}
                                value={status}
                                onChange={(e) => setStatus(e.target.value)}
                                aria-label="Filter by status"
                            >
                                <option value="">All status</option>
                                <option value="in_stock">In stock</option>
                                <option value="low_stock">Low stock</option>
                                <option value="out_of_stock">Out of stock</option>
                            </select>

                            {/* Open the Add Item dialog */}
                            <Button
                                type="button"
                                className="rounded-full bg-blue-600 text-white hover:bg-blue-700 dark:bg-[#0b4fff] dark:hover:bg-[#2f6bff]"
                                onClick={() => setAddOpen(true)}
                            >
                                <Plus className="h-4 w-4" />
                                Add Item
                            </Button>
                        </div>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[800px] text-left text-sm">
                            {/* Column headers */}
                            <thead>
                                <tr className="bg-muted/50 text-[11px] font-semibold tracking-wide text-muted-foreground uppercase dark:bg-[#0d1a30] dark:text-slate-300">
                                    <SortableTh label="SKU" sortKey="sku" sort={sort} onSort={toggleSort} />
                                    <SortableTh label="Name" sortKey="name" sort={sort} onSort={toggleSort} />
                                    <th className="px-3 py-3">Img</th>
                                    <SortableTh label="Ctgry" sortKey="category" sort={sort} onSort={toggleSort} />
                                    <SortableTh label="Qty" sortKey="quantity" sort={sort} onSort={toggleSort} />
                                    <SortableTh label="Date" sortKey="date_added" sort={sort} onSort={toggleSort} />
                                    <SortableTh label="Status" sortKey="status" sort={sort} onSort={toggleSort} />
                                    <th className="px-3 py-3 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {/* Empty table message */}
                                {rows.length === 0 && (
                                    <tr>
                                        <td
                                            colSpan={8}
                                            className="px-4 py-10 text-center text-muted-foreground"
                                        >
                                            {hasFilters
                                                ? 'No items found.'
                                                : 'No items yet. Click "Add Item" to create one.'}
                                        </td>
                                    </tr>
                                )}

                                {/* Item rows */}
                                {rows.map((item) => {
                                    const badge = statusStyles[item.stock_status];

                                    return (
                                        <tr
                                            key={item.id}
                                            className="border-t border-border dark:border-white/5"
                                        >
                                            {/* SKU and name */}
                                            <td className="px-3 py-3 font-semibold text-blue-700 dark:text-white">
                                                {item.sku}
                                            </td>
                                            <td className="px-3 py-3 font-medium">
                                                {item.name}
                                            </td>
                                            {/* Image (or placeholder icon) */}
                                            <td className="px-3 py-3">
                                                {item.image_path ? (
                                                    <img
                                                        src={`/storage/${item.image_path}`}
                                                        alt={item.name}
                                                        className="h-10 w-10 rounded-md border border-border bg-white object-cover dark:border-transparent"
                                                    />
                                                ) : (
                                                    <div className="flex h-10 w-10 items-center justify-center rounded-md border border-border bg-muted text-muted-foreground dark:border-transparent dark:bg-white dark:text-slate-600">
                                                        <Package className="h-5 w-5" />
                                                    </div>
                                                )}
                                            </td>
                                            {/* Category, quantity, date */}
                                            <td className="px-3 py-3">
                                                {item.category ?? '-'}
                                            </td>
                                            <td className="px-3 py-3 font-semibold">
                                                {item.quantity}
                                            </td>
                                            <td className="px-3 py-3 text-xs text-muted-foreground dark:text-slate-300">
                                                {item.date_added ?? '-'}
                                            </td>
                                            {/* Status badge */}
                                            <td className="px-3 py-3">
                                                <span
                                                    className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-medium whitespace-nowrap ${badge.className}`}
                                                >
                                                    {badge.label}
                                                </span>
                                            </td>
                                            {/* Row buttons: details, restock */}
                                            <td className="px-3 py-3">
                                                <div className="flex items-center justify-end gap-2">
                                                    <Button
                                                        type="button"
                                                        variant="ghost"
                                                        size="icon"
                                                        aria-label={`Details for ${item.name}`}
                                                        title="Details"
                                                        onClick={() => setDetailsId(item.id)}
                                                    >
                                                        <Info className="h-4 w-4" />
                                                    </Button>
                                                    <Button
                                                        type="button"
                                                        size="icon"
                                                        className={actionButtonClass}
                                                        aria-label={`Restock ${item.name}`}
                                                        title="Restock"
                                                        onClick={() => setRestockId(item.id)}
                                                    >
                                                        <Truck className="h-4 w-4" />
                                                    </Button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>

                    {/* Pagination (the backend sends 15 items per page) */}
                    {pageLinks.length > 3 && (
                        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border p-4 dark:border-white/5">
                            <p className="text-xs text-muted-foreground">
                                Showing {inventories.meta.from ?? 0} to{' '}
                                {inventories.meta.to ?? 0} of {inventories.meta.total}
                            </p>
                            <div className="flex gap-1">
                                {pageLinks.map((link, i) =>
                                    link.url ? (
                                        <Link
                                            key={i}
                                            href={link.url}
                                            preserveScroll
                                            preserveState
                                            className={`rounded-full px-3 py-1 text-xs ${
                                                link.active
                                                    ? 'bg-blue-600 text-white dark:bg-[#0b4fff]'
                                                    : 'bg-blue-100 text-blue-700 hover:bg-blue-200 dark:bg-[#0b162b] dark:text-slate-300 dark:hover:bg-[#111d35]'
                                            }`}
                                            dangerouslySetInnerHTML={{
                                                __html: link.label,
                                            }}
                                        />
                                    ) : (
                                        <span
                                            key={i}
                                            className="rounded-full bg-muted px-3 py-1 text-xs text-muted-foreground opacity-50 dark:bg-[#0b162b]"
                                            dangerouslySetInnerHTML={{
                                                __html: link.label,
                                            }}
                                        />
                                    ),
                                )}
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Dialogs: add, details, restock */}
            <AddItemModal
                open={addOpen}
                onOpenChange={setAddOpen}
                categories={categories}
                suppliers={suppliers}
            />

            <ItemDetailsModal
                item={detailsItem}
                onClose={() => setDetailsId(null)}
            />

            <RestockModal
                item={restockItem}
                suppliers={suppliers}
                onClose={() => setRestockId(null)}
            />
        </>
    );
}

InventoryIndex.layout = {
    breadcrumbs: [{ title: 'Inventory', href: index() }],
};
