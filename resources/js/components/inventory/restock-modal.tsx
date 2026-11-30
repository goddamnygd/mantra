import { router } from '@inertiajs/react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { toast } from 'sonner';
import { Field } from '@/components/inventory/field';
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
import { findByName, firstError } from '@/lib/inventory-utils';
import { restock } from '@/routes/inventory';
import type { InventoryItem, Option } from '@/types/inventory';

type Errors = { supplier?: string; quantity?: string; unitCost?: string };

const selectClass =
    'h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 dark:bg-input/30';

// Restock form: supplier, quantity, optional unit cost.
// The backend adds the stock right away and records a purchase.
function RestockForm({
    item,
    suppliers,
    onClose,
}: {
    item: InventoryItem;
    suppliers: Option[];
    onClose: () => void;
}) {
    const [supplierId, setSupplierId] = useState(
        item.supplier
            ? String(findByName(suppliers, item.supplier)?.id ?? '')
            : '',
    );
    const [quantity, setQuantity] = useState('');
    const [unitCost, setUnitCost] = useState('');
    const [errors, setErrors] = useState<Errors>({});
    const [processing, setProcessing] = useState(false);

    function handleSubmit(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();

        const found: Errors = {};

        if (
            !/^\d+$/.test(quantity.trim()) ||
            Number.parseInt(quantity, 10) < 1
        ) {
            found.quantity = 'Enter a whole number of 1 or more.';
        }

        if (
            unitCost.trim() !== '' &&
            (!Number.isFinite(Number(unitCost)) || Number(unitCost) < 0)
        ) {
            found.unitCost = 'Enter a cost of 0 or more.';
        }

        if (Object.keys(found).length > 0) {
            setErrors(found);

            return;
        }

        // Only send the optional fields when they were filled in
        const payload: Record<string, string | number> = {
            quantity: Number.parseInt(quantity, 10),
        };

        if (supplierId) {
            payload.supplier_id = Number(supplierId);
        }

        if (unitCost.trim() !== '') {
            payload.unit_cost = Number(unitCost);
        }

        router.post(restock.url({ inventory: item.id }), payload, {
            preserveScroll: true,
            onStart: () => setProcessing(true),
            onFinish: () => setProcessing(false),
            onSuccess: () => {
                toast.success(`${item.name} restocked successfully.`);
                onClose();
            },
            onError: (serverErrors) => {
                setErrors({
                    quantity: firstError(serverErrors, 'quantity'),
                    supplier: firstError(serverErrors, 'supplier_id'),
                    unitCost: firstError(serverErrors, 'unit_cost'),
                });
                toast.error(
                    Object.values(serverErrors)[0] ??
                        'Could not restock. Check the form.',
                );
            },
        });
    }

    return (
        <form onSubmit={handleSubmit} noValidate className="grid gap-4">
            {/* Title and current stock */}
            <DialogHeader>
                <DialogTitle>Restock {item.name}</DialogTitle>
                <DialogDescription>
                    Current stock: {item.quantity} (reorder level{' '}
                    {item.reorder_level}). The quantity is added to stock right
                    away and saved as a purchase.
                </DialogDescription>
            </DialogHeader>

            {/* Supplier (must be an existing supplier) */}
            <Field
                label="Supplier"
                htmlFor="restock-supplier"
                error={errors.supplier}
            >
                <select
                    id="restock-supplier"
                    className={selectClass}
                    value={supplierId}
                    onChange={(e) => {
                        setSupplierId(e.target.value);
                        setErrors((c) => ({ ...c, supplier: undefined }));
                    }}
                >
                    <option value="">Keep current supplier</option>
                    {suppliers.map((s) => (
                        <option key={s.id} value={s.id}>
                            {s.name}
                        </option>
                    ))}
                </select>
            </Field>

            {/* Quantity and unit cost */}
            <div className="grid gap-4 sm:grid-cols-2">
                <Field
                    label="Quantity"
                    htmlFor="restock-quantity"
                    error={errors.quantity}
                >
                    <Input
                        id="restock-quantity"
                        inputMode="numeric"
                        value={quantity}
                        onChange={(e) => {
                            setQuantity(e.target.value);
                            setErrors((c) => ({ ...c, quantity: undefined }));
                        }}
                        autoFocus
                    />
                </Field>
                <Field
                    label="Unit cost (₱, optional)"
                    htmlFor="restock-unit-cost"
                    error={errors.unitCost}
                >
                    <Input
                        id="restock-unit-cost"
                        inputMode="decimal"
                        value={unitCost}
                        placeholder={item.item_cost}
                        onChange={(e) => {
                            setUnitCost(e.target.value);
                            setErrors((c) => ({ ...c, unitCost: undefined }));
                        }}
                    />
                </Field>
            </div>

            {/* Cancel and Restock buttons */}
            <DialogFooter>
                <Button type="button" variant="outline" onClick={onClose}>
                    Cancel
                </Button>
                <Button
                    type="submit"
                    disabled={processing}
                    className="bg-blue-600 text-white hover:bg-blue-700 dark:bg-[#0b4fff] dark:hover:bg-[#2f6bff]"
                >
                    {processing ? 'Saving...' : 'Restock'}
                </Button>
            </DialogFooter>
        </form>
    );
}

// Restock dialog: opens when an item is selected
export function RestockModal({
    item,
    suppliers,
    onClose,
}: {
    item: InventoryItem | null;
    suppliers: Option[];
    onClose: () => void;
}) {
    return (
        <Dialog
            open={item !== null}
            onOpenChange={(open) => {
                if (!open) {
                    onClose();
                }
            }}
        >
            <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-md">
                {item && (
                    <RestockForm
                        key={item.id}
                        item={item}
                        suppliers={suppliers}
                        onClose={onClose}
                    />
                )}
            </DialogContent>
        </Dialog>
    );
}
