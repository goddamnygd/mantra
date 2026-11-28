import { Head, Link, router, useForm } from '@inertiajs/react';
import {
    Boxes,
    Package,
    Plus,
    Search,
    TrendingDown,
    Truck,
    Wallet,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { FormEvent, ReactNode } from 'react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { index, restock, store } from '@/routes/inventory';

/* ----------------------------- Types ----------------------------- */

type StockStatus = 'in_stock' | 'low_stock' | 'out_of_stock';

type InventoryItem = {
    id: number;
    sku: string;
    name: string;
    category: string | null;
    supplier: string | null;
    image_path: string | null;
    quantity: number;
    reorder_level: number;
    item_cost: string;
    date_added: string | null;
    stock_status: StockStatus;
};

type Option = { id: number; name: string };

type PageLink = { url: string | null; label: string; active: boolean };

type Props = {
    inventories: {
        data: InventoryItem[];
        meta: {
            links: PageLink[];
            total: number;
            from: number | null;
            to: number | null;
        };
    };
    summary: {
        total_value: number;
        total_supplies: number;
        low_stock: number;
    };
    filters: { search?: string; category_id?: string; status?: string };
    categories: Option[];
    suppliers: Option[];
};

/* ---------------------------- Helpers ---------------------------- */

const peso = new Intl.NumberFormat('en-PH', {
    style: 'currency',
    currency: 'PHP',
    maximumFractionDigits: 2,
});

const STATUS: Record<StockStatus, { label: string; className: string }> = {
    in_stock: {
        label: 'In Stock',
        className: 'bg-blue-100 text-blue-700 dark:bg-[#0b4fff] dark:text-white',
    },
    low_stock: {
        label: 'Low Stock',
        className:
            'bg-yellow-100 text-yellow-800 dark:bg-yellow-500 dark:text-black',
    },
    out_of_stock: {
        label: 'Out of Stock',
        className: 'bg-red-100 text-red-700 dark:bg-red-600 dark:text-white',
    },
};

const selectClass =
    'h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 dark:border-transparent dark:bg-[#0b162b]';

const primaryBtn =
    'bg-blue-600 text-white hover:bg-blue-700 dark:bg-[#0b4fff] dark:hover:bg-[#2f6bff]';

const darkInput = 'dark:border-transparent dark:bg-[#0b162b]';

/* ------------------------- Small components ------------------------- */

function StatusBadge({ status }: { status: StockStatus }) {
    const { label, className } = STATUS[status];

    return (
        <span
            className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium whitespace-nowrap ${className}`}
        >
            {label}
        </span>
    );
}

function SummaryCard({
    icon,
    label,
    value,
}: {
    icon: ReactNode;
    label: string;
    value: string;
}) {
    return (
        <div className="flex items-center justify-between rounded-xl border border-border bg-card p-4 text-card-foreground shadow-sm dark:border-white/5 dark:bg-[#111d35]">
            <div>
                <p className="text-xs text-muted-foreground dark:text-slate-300">
                    {label}
                </p>
                <p className="mt-1 text-2xl font-extrabold">{value}</p>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100 text-blue-700 dark:bg-[#0b4fff] dark:text-white">
                {icon}
            </div>
        </div>
    );
}

function FieldError({ message }: { message?: string }) {
    return message ? <p className="text-xs text-red-600">{message}</p> : null;
}

function ModeToggle({
    mode,
    onChange,
}: {
    mode: 'existing' | 'new';
    onChange: (mode: 'existing' | 'new') => void;
}) {
    const btn = (active: boolean) =>
        `flex-1 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
            active
                ? 'bg-blue-600 text-white dark:bg-[#0b4fff]'
                : 'bg-blue-100 text-blue-700 hover:bg-blue-200 dark:bg-[#0b162b] dark:text-slate-300 dark:hover:bg-[#111d35]'
        }`;

    return (
        <div className="flex w-52 gap-1">
            <button
                type="button"
                className={btn(mode === 'existing')}
                onClick={() => onChange('existing')}
            >
                Existing
            </button>
            <button
                type="button"
                className={btn(mode === 'new')}
                onClick={() => onChange('new')}
            >
                New
            </button>
        </div>
    );
}

/* ------------------------- Restock dialog ------------------------- */

function RestockDialog({
    item,
    suppliers,
    onClose,
}: {
    item: InventoryItem | null;
    suppliers: Option[];
    onClose: () => void;
}) {
    const form = useForm({
        quantity: '',
        supplier_id: '',
        unit_cost: '',
    });

    // Reset the form whenever a different item is opened
    useEffect(() => {
        form.reset();
        form.clearErrors();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [item?.id]);

    const quantity = Number(form.data.quantity) || 0;
    const unitCost = Number(form.data.unit_cost || item?.item_cost || 0);

    function submit(e: FormEvent) {
        e.preventDefault();

        if (!item) {
            return;
        }

        form.post(restock.url({ inventory: item.id }), {
            preserveScroll: true,
            onSuccess: () => {
                toast.success(`${item.name} restocked successfully.`);
                form.reset();
                onClose();
            },
            onError: (errors) =>
                toast.error(
                    Object.values(errors)[0] ?? 'Could not restock. Check the form.',
                ),
        });
    }

    return (
        <Dialog open={item !== null} onOpenChange={(open) => !open && onClose()}>
            <DialogContent className="dark:border-white/5 dark:bg-[#0d1a30]">
                <form onSubmit={submit} className="grid gap-4">
                    <DialogHeader>
                        <DialogTitle>Restock {item?.name}</DialogTitle>
                        <DialogDescription>
                            Current stock: {item?.quantity} (reorder level{' '}
                            {item?.reorder_level}). This records a purchase.
                        </DialogDescription>
                    </DialogHeader>

                    <div className="grid gap-1.5">
                        <Label htmlFor="quantity">Quantity to add</Label>
                        <Input
                            id="quantity"
                            type="number"
                            min={1}
                            value={form.data.quantity}
                            onChange={(e) => form.setData('quantity', e.target.value)}
                            className={darkInput}
                            autoFocus
                        />
                        <FieldError message={form.errors.quantity} />
                    </div>

                    <div className="grid gap-1.5">
                        <Label htmlFor="supplier_id">Supplier</Label>
                        <select
                            id="supplier_id"
                            className={selectClass}
                            value={form.data.supplier_id}
                            onChange={(e) => form.setData('supplier_id', e.target.value)}
                        >
                            <option value="">
                                {item?.supplier ?? 'Keep current supplier'}
                            </option>
                            {suppliers.map((s) => (
                                <option key={s.id} value={s.id}>
                                    {s.name}
                                </option>
                            ))}
                        </select>
                        <FieldError message={form.errors.supplier_id} />
                    </div>

                    <div className="grid gap-1.5">
                        <Label htmlFor="unit_cost">Unit cost (optional)</Label>
                        <Input
                            id="unit_cost"
                            type="number"
                            step="0.01"
                            min={0}
                            placeholder={item?.item_cost}
                            value={form.data.unit_cost}
                            onChange={(e) => form.setData('unit_cost', e.target.value)}
                            className={darkInput}
                        />
                        <FieldError message={form.errors.unit_cost} />
                    </div>

                    <div className="flex items-center justify-between rounded-lg bg-muted px-3 py-2 text-sm dark:bg-[#0b162b]">
                        <span className="text-muted-foreground dark:text-slate-300">
                            Purchase total
                        </span>
                        <span className="font-semibold">
                            {peso.format(quantity * unitCost)}
                        </span>
                    </div>

                    <DialogFooter>
                        <Button type="button" variant="outline" onClick={onClose}>
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            className={primaryBtn}
                            disabled={form.processing || !form.data.quantity}
                        >
                            {form.processing ? 'Saving...' : 'Restock'}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}

/* ------------------------- Add item dialog ------------------------- */

function AddItemDialog({
    open,
    onClose,
    categories,
    suppliers,
}: {
    open: boolean;
    onClose: () => void;
    categories: Option[];
    suppliers: Option[];
}) {
    const [categoryMode, setCategoryMode] = useState<'existing' | 'new'>('existing');
    const [supplierMode, setSupplierMode] = useState<'existing' | 'new'>('existing');

    const form = useForm<{
        name: string;
        sku: string;
        stockcode: string;
        category_id: string;
        new_category_name: string;
        supplier_id: string;
        new_supplier_name: string;
        new_supplier_contact_person: string;
        new_supplier_contact_number: string;
        price: string;
        item_cost: string;
        quantity: string;
        reorder_level: string;
        description: string;
        image: File | null;
    }>({
        name: '',
        sku: '',
        stockcode: '',
        category_id: '',
        new_category_name: '',
        supplier_id: '',
        new_supplier_name: '',
        new_supplier_contact_person: '',
        new_supplier_contact_number: '',
        price: '',
        item_cost: '',
        quantity: '0',
        reorder_level: '10',
        description: '',
        image: null,
    });

    // Switching modes clears the other mode's fields so only one is ever sent
    function switchCategoryMode(mode: 'existing' | 'new') {
        setCategoryMode(mode);
        form.clearErrors('category_id', 'new_category_name');
        form.setData((data) => ({ ...data, category_id: '', new_category_name: '' }));
    }

    function switchSupplierMode(mode: 'existing' | 'new') {
        setSupplierMode(mode);
        form.clearErrors(
            'supplier_id',
            'new_supplier_name',
            'new_supplier_contact_person',
            'new_supplier_contact_number',
        );
        form.setData((data) => ({
            ...data,
            supplier_id: '',
            new_supplier_name: '',
            new_supplier_contact_person: '',
            new_supplier_contact_number: '',
        }));
    }

    function submit(e: FormEvent) {
        e.preventDefault();

        form.post(store.url(), {
            forceFormData: true, // needed for the image upload
            preserveScroll: true,
            onSuccess: () => {
                toast.success('Item added to inventory.');
                form.reset();
                setCategoryMode('existing');
                setSupplierMode('existing');
                onClose();
            },
            onError: (errors) =>
                toast.error(
                    Object.values(errors)[0] ?? 'Could not add item. Check the form.',
                ),
        });
    }

    return (
        <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
            <DialogContent className="max-h-[90vh] overflow-y-auto dark:border-white/5 dark:bg-[#0d1a30]">
                <form onSubmit={submit} className="grid gap-4">
                    <DialogHeader>
                        <DialogTitle>Add Item</DialogTitle>
                        <DialogDescription>
                            Creates the product (and category or supplier, if new) and adds
                            it to inventory with its starting stock.
                        </DialogDescription>
                    </DialogHeader>

                    <div className="grid grid-cols-2 gap-3">
                        <div className="grid gap-1.5">
                            <Label htmlFor="name">Name</Label>
                            <Input
                                id="name"
                                value={form.data.name}
                                onChange={(e) => form.setData('name', e.target.value)}
                                className={darkInput}
                                autoFocus
                            />
                            <FieldError message={form.errors.name} />
                        </div>
                        <div className="grid gap-1.5">
                            <Label htmlFor="sku">SKU</Label>
                            <Input
                                id="sku"
                                value={form.data.sku}
                                onChange={(e) => form.setData('sku', e.target.value)}
                                className={darkInput}
                            />
                            <FieldError message={form.errors.sku} />
                        </div>
                    </div>

                    {/* Category: existing reference or create new */}
                    <div className="grid gap-2 rounded-lg border border-border p-3 dark:border-white/5">
                        <div className="flex items-center justify-between">
                            <Label>Category</Label>
                            <ModeToggle mode={categoryMode} onChange={switchCategoryMode} />
                        </div>

                        {categoryMode === 'existing' ? (
                            <>
                                <select
                                    id="category_id"
                                    className={selectClass}
                                    value={form.data.category_id}
                                    onChange={(e) =>
                                        form.setData('category_id', e.target.value)
                                    }
                                >
                                    <option value="">Select category</option>
                                    {categories.map((c) => (
                                        <option key={c.id} value={c.id}>
                                            {c.name}
                                        </option>
                                    ))}
                                </select>
                                <FieldError message={form.errors.category_id} />
                            </>
                        ) : (
                            <div className="grid gap-1.5">
                                <Input
                                    placeholder="New category name"
                                    value={form.data.new_category_name}
                                    onChange={(e) =>
                                        form.setData('new_category_name', e.target.value)
                                    }
                                    className={darkInput}
                                />
                                <FieldError
                                    message={
                                        form.errors.new_category_name ??
                                        form.errors.category_id
                                    }
                                />
                            </div>
                        )}
                    </div>

                    {/* Supplier: existing reference or create new */}
                    <div className="grid gap-2 rounded-lg border border-border p-3 dark:border-white/5">
                        <div className="flex items-center justify-between">
                            <Label>Supplier (optional)</Label>
                            <ModeToggle mode={supplierMode} onChange={switchSupplierMode} />
                        </div>

                        {supplierMode === 'existing' ? (
                            <>
                                <select
                                    id="new_supplier_id"
                                    className={selectClass}
                                    value={form.data.supplier_id}
                                    onChange={(e) =>
                                        form.setData('supplier_id', e.target.value)
                                    }
                                >
                                    <option value="">No supplier</option>
                                    {suppliers.map((s) => (
                                        <option key={s.id} value={s.id}>
                                            {s.name}
                                        </option>
                                    ))}
                                </select>
                                <FieldError message={form.errors.supplier_id} />
                            </>
                        ) : (
                            <>
                                <div className="grid gap-1.5">
                                    <Input
                                        placeholder="Supplier name"
                                        value={form.data.new_supplier_name}
                                        onChange={(e) =>
                                            form.setData('new_supplier_name', e.target.value)
                                        }
                                        className={darkInput}
                                    />
                                    <FieldError message={form.errors.new_supplier_name} />
                                </div>
                                <div className="grid grid-cols-2 gap-3">
                                    <div className="grid gap-1.5">
                                        <Input
                                            placeholder="Contact person"
                                            value={form.data.new_supplier_contact_person}
                                            onChange={(e) =>
                                                form.setData(
                                                    'new_supplier_contact_person',
                                                    e.target.value,
                                                )
                                            }
                                            className={darkInput}
                                        />
                                        <FieldError
                                            message={form.errors.new_supplier_contact_person}
                                        />
                                    </div>
                                    <div className="grid gap-1.5">
                                        <Input
                                            placeholder="Contact number"
                                            value={form.data.new_supplier_contact_number}
                                            onChange={(e) =>
                                                form.setData(
                                                    'new_supplier_contact_number',
                                                    e.target.value,
                                                )
                                            }
                                            className={darkInput}
                                        />
                                        <FieldError
                                            message={form.errors.new_supplier_contact_number}
                                        />
                                    </div>
                                </div>
                            </>
                        )}
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                        <div className="grid gap-1.5">
                            <Label htmlFor="price">Selling price</Label>
                            <Input
                                id="price"
                                type="number"
                                step="0.01"
                                min={0}
                                value={form.data.price}
                                onChange={(e) => form.setData('price', e.target.value)}
                                className={darkInput}
                            />
                            <FieldError message={form.errors.price} />
                        </div>
                        <div className="grid gap-1.5">
                            <Label htmlFor="item_cost">Unit cost</Label>
                            <Input
                                id="item_cost"
                                type="number"
                                step="0.01"
                                min={0}
                                value={form.data.item_cost}
                                onChange={(e) =>
                                    form.setData('item_cost', e.target.value)
                                }
                                className={darkInput}
                            />
                            <FieldError message={form.errors.item_cost} />
                        </div>
                    </div>

                    <div className="grid grid-cols-3 gap-3">
                        <div className="grid gap-1.5">
                            <Label htmlFor="new_quantity">Quantity</Label>
                            <Input
                                id="new_quantity"
                                type="number"
                                min={0}
                                value={form.data.quantity}
                                onChange={(e) =>
                                    form.setData('quantity', e.target.value)
                                }
                                className={darkInput}
                            />
                            <FieldError message={form.errors.quantity} />
                        </div>
                        <div className="grid gap-1.5">
                            <Label htmlFor="reorder_level">Reorder level</Label>
                            <Input
                                id="reorder_level"
                                type="number"
                                min={0}
                                value={form.data.reorder_level}
                                onChange={(e) =>
                                    form.setData('reorder_level', e.target.value)
                                }
                                className={darkInput}
                            />
                            <FieldError message={form.errors.reorder_level} />
                        </div>
                        <div className="grid gap-1.5">
                            <Label htmlFor="stockcode">Stock code</Label>
                            <Input
                                id="stockcode"
                                placeholder="Optional"
                                value={form.data.stockcode}
                                onChange={(e) =>
                                    form.setData('stockcode', e.target.value)
                                }
                                className={darkInput}
                            />
                            <FieldError message={form.errors.stockcode} />
                        </div>
                    </div>

                    <div className="grid gap-1.5">
                        <Label htmlFor="description">Description (optional)</Label>
                        <Input
                            id="description"
                            value={form.data.description}
                            onChange={(e) =>
                                form.setData('description', e.target.value)
                            }
                            className={darkInput}
                        />
                        <FieldError message={form.errors.description} />
                    </div>

                    <div className="grid gap-1.5">
                        <Label htmlFor="image">Image (optional)</Label>
                        <Input
                            id="image"
                            type="file"
                            accept="image/*"
                            onChange={(e) =>
                                form.setData('image', e.target.files?.[0] ?? null)
                            }
                            className={darkInput}
                        />
                        <FieldError message={form.errors.image} />
                    </div>

                    <DialogFooter>
                        <Button type="button" variant="outline" onClick={onClose}>
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            className={primaryBtn}
                            disabled={form.processing}
                        >
                            {form.processing ? 'Saving...' : 'Add Item'}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}

/* ------------------------------ Page ------------------------------ */

export default function Inventory({
    inventories,
    summary,
    filters,
    categories,
    suppliers,
}: Props) {
    const [search, setSearch] = useState(filters.search ?? '');
    const [status, setStatus] = useState(filters.status ?? '');
    const [categoryId, setCategoryId] = useState(filters.category_id ?? '');
    const [restocking, setRestocking] = useState<InventoryItem | null>(null);
    const [adding, setAdding] = useState(false);

    // Debounced filtering (skips the first render)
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

    const rows = inventories.data;
    const pageLinks = inventories.meta.links;

    return (
        <>
            <Head title="Inventory" />

            <div className="flex flex-col gap-6 p-4">
                {/* Page heading */}
                <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                        <h1 className="text-3xl font-extrabold tracking-tight">
                            Inventory
                        </h1>
                        <p className="mt-1 text-sm text-muted-foreground">
                            Manage your items and supplies
                        </p>
                    </div>
                    <Button
                        type="button"
                        className={`rounded-full ${primaryBtn}`}
                        onClick={() => setAdding(true)}
                    >
                        <Plus className="h-4 w-4" />
                        Add Item
                    </Button>
                </div>

                {/* Summary cards */}
                <div className="grid gap-4 md:grid-cols-3">
                    <SummaryCard
                        icon={<Wallet className="h-5 w-5" />}
                        label="Total Inventory Value"
                        value={peso.format(summary.total_value)}
                    />
                    <SummaryCard
                        icon={<Boxes className="h-5 w-5" />}
                        label="Total Supplies"
                        value={`${summary.total_supplies.toLocaleString()} Items`}
                    />
                    <SummaryCard
                        icon={<TrendingDown className="h-5 w-5" />}
                        label="Low Stock Total"
                        value={`${summary.low_stock.toLocaleString()} Items`}
                    />
                </div>

                {/* Items table */}
                <div className="overflow-hidden rounded-xl border border-border bg-card text-card-foreground shadow-sm dark:border-white/5 dark:bg-[#0d1a30]">
                    <div className="flex flex-wrap items-center justify-between gap-3 p-4 dark:bg-[#111d35]">
                        <div>
                            <h2 className="text-sm font-semibold">All Items</h2>
                            <p className="text-xs text-muted-foreground">
                                {inventories.meta.total} Items
                            </p>
                        </div>

                        <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
                            <select
                                className={`${selectClass} sm:w-40`}
                                value={categoryId}
                                onChange={(e) => setCategoryId(e.target.value)}
                            >
                                <option value="">All categories</option>
                                {categories.map((c) => (
                                    <option key={c.id} value={c.id}>
                                        {c.name}
                                    </option>
                                ))}
                            </select>

                            <select
                                className={`${selectClass} sm:w-36`}
                                value={status}
                                onChange={(e) => setStatus(e.target.value)}
                            >
                                <option value="">All status</option>
                                <option value="in_stock">In Stock</option>
                                <option value="low_stock">Low Stock</option>
                                <option value="out_of_stock">Out of Stock</option>
                            </select>

                            <div className="relative w-full min-w-0 sm:w-64">
                                <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                                <Input
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder="Search products, SKU..."
                                    className={`rounded-full pl-9 ${darkInput}`}
                                />
                            </div>
                        </div>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead className="text-left text-xs text-muted-foreground dark:text-slate-300">
                                <tr>
                                    <th className="px-4 py-3 font-medium">SKU</th>
                                    <th className="px-4 py-3 font-medium">Name</th>
                                    <th className="px-4 py-3 font-medium">Image</th>
                                    <th className="px-4 py-3 font-medium">Category</th>
                                    <th className="px-4 py-3 font-medium">Qty</th>
                                    <th className="px-4 py-3 font-medium">Date Added</th>
                                    <th className="px-4 py-3 font-medium">Status</th>
                                    <th className="px-4 py-3 text-right font-medium">
                                        Actions
                                    </th>
                                </tr>
                            </thead>
                            <tbody>
                                {rows.length === 0 && (
                                    <tr>
                                        <td
                                            colSpan={8}
                                            className="px-4 py-10 text-center text-muted-foreground"
                                        >
                                            No inventory items found.
                                        </td>
                                    </tr>
                                )}

                                {rows.map((item) => (
                                    <tr
                                        key={item.id}
                                        className="border-t border-border dark:border-white/5"
                                    >
                                        <td className="px-4 py-3 font-mono text-xs">
                                            {item.sku}
                                        </td>
                                        <td className="px-4 py-3 font-medium">
                                            {item.name}
                                        </td>
                                        <td className="px-4 py-3">
                                            {item.image_path ? (
                                                <img
                                                    src={`/storage/${item.image_path}`}
                                                    alt={item.name}
                                                    className="h-9 w-9 rounded-md border border-border bg-white object-cover dark:border-transparent"
                                                />
                                            ) : (
                                                <div className="flex h-9 w-9 items-center justify-center rounded-md border border-border bg-muted text-muted-foreground dark:border-transparent dark:bg-white dark:text-slate-600">
                                                    <Package className="h-4 w-4" />
                                                </div>
                                            )}
                                        </td>
                                        <td className="px-4 py-3 text-muted-foreground dark:text-slate-300">
                                            {item.category ?? '-'}
                                        </td>
                                        <td className="px-4 py-3 font-semibold">
                                            {item.quantity}
                                        </td>
                                        <td className="px-4 py-3 text-muted-foreground dark:text-slate-300">
                                            {item.date_added ?? '-'}
                                        </td>
                                        <td className="px-4 py-3">
                                            <StatusBadge status={item.stock_status} />
                                        </td>
                                        <td className="px-4 py-3 text-right">
                                            <Button
                                                type="button"
                                                size="icon"
                                                className="h-7 w-7 bg-blue-100 text-blue-700 hover:bg-blue-200 dark:bg-[#0b4fff] dark:text-white dark:hover:bg-[#2f6bff]"
                                                aria-label={`Restock ${item.name}`}
                                                title="Restock"
                                                onClick={() => setRestocking(item)}
                                            >
                                                <Truck className="h-3.5 w-3.5" />
                                            </Button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {/* Pagination */}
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

            <AddItemDialog
                open={adding}
                onClose={() => setAdding(false)}
                categories={categories}
                suppliers={suppliers}
            />

            <RestockDialog
                item={restocking}
                suppliers={suppliers}
                onClose={() => setRestocking(null)}
            />
        </>
    );
}

Inventory.layout = {
    breadcrumbs: [{ title: 'Inventory', href: index() }],
};