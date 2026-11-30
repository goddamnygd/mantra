import { router } from '@inertiajs/react';
import { useRef, useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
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
import { store } from '@/routes/inventory';
import type { Option } from '@/types/inventory';

// Form values and error messages
type FormState = {
    sku: string;
    name: string;
    category: string;
    supplier: string;
    quantity: string;
    price: string;
    itemCost: string;
    reorderLevel: string;
};
type FormErrors = Partial<Record<keyof FormState | 'image', string>>;

// Starting values of an empty form
const EMPTY_FORM: FormState = {
    sku: '',
    name: '',
    category: '',
    supplier: '',
    quantity: '0',
    price: '0',
    itemCost: '0',
    reorderLevel: '10',
};

// Allowed image types and size limit (2 MB, same as the backend)
const ACCEPTED_IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/webp'];
const MAX_IMAGE_SIZE = 2 * 1024 * 1024;

// Check each field and return the error messages.
// (SKU duplicates are checked by the backend, since only one page is loaded here.)
function validateForm(form: FormState): FormErrors {
    const errors: FormErrors = {};

    if (!form.sku.trim()) {
        errors.sku = 'SKU is required.';
    }

    if (!form.name.trim()) {
        errors.name = 'Name is required.';
    }

    if (!form.category.trim()) {
        errors.category = 'Category is required.';
    }

    // The database needs a supplier for every inventory row
    if (!form.supplier.trim()) {
        errors.supplier = 'Supplier is required.';
    }

    if (!/^\d+$/.test(form.quantity.trim())) {
        errors.quantity = 'Enter a whole number (0 or more).';
    }

    const price = Number(form.price);

    if (form.price.trim() === '' || !Number.isFinite(price) || price < 0) {
        errors.price = 'Enter a price (0 or more).';
    }

    const cost = Number(form.itemCost);

    if (form.itemCost.trim() === '' || !Number.isFinite(cost) || cost < 0) {
        errors.itemCost = 'Enter a cost (0 or more).';
    }

    if (!/^\d+$/.test(form.reorderLevel.trim())) {
        errors.reorderLevel = 'Enter a whole number (0 or more).';
    }

    return errors;
}

// Add item dialog
export function AddItemModal({
    open,
    onOpenChange,
    categories,
    suppliers,
}: {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    categories: Option[];
    suppliers: Option[];
}) {
    // Form values, errors, and the chosen image
    const [form, setForm] = useState<FormState>(EMPTY_FORM);
    const [errors, setErrors] = useState<FormErrors>({});
    const [image, setImage] = useState<{ file: File; url: string } | null>(null);
    const [imageError, setImageError] = useState('');
    const [processing, setProcessing] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    // Clear everything (form, errors, image preview)
    function resetAll() {
        if (image) {
            URL.revokeObjectURL(image.url);
        }

        setImage(null);
        setImageError('');
        setForm(EMPTY_FORM);
        setErrors({});
    }

    // Reset the form when the dialog closes
    function handleOpenChange(next: boolean) {
        if (!next) {
            resetAll();
        }

        onOpenChange(next);
    }

    // Check the picked image (type and size), then show a preview
    function handleImageChange(e: ChangeEvent<HTMLInputElement>) {
        const file = e.target.files?.[0];

        if (!file) {
            return;
        }

        if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
            setImageError('Use a PNG, JPG or WebP image.');
            e.target.value = '';

            return;
        }

        if (file.size > MAX_IMAGE_SIZE) {
            setImageError('Image must be 2 MB or smaller.');
            e.target.value = '';

            return;
        }

        if (image) {
            URL.revokeObjectURL(image.url);
        }

        setImage({ file, url: URL.createObjectURL(file) });
        setImageError('');
    }

    // Remove the chosen image
    function removeImage() {
        if (image) {
            URL.revokeObjectURL(image.url);
        }

        setImage(null);
        setImageError('');

        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    }

    // Update one field and clear its error
    function setField(key: keyof FormState, value: string) {
        setForm((current) => ({ ...current, [key]: value }));
        setErrors((current) => ({ ...current, [key]: undefined }));
    }

    // Validate, then send the item to the backend
    function handleSubmit(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();

        const found = validateForm(form);

        if (Object.keys(found).length > 0) {
            setErrors(found);

            return;
        }

        // Field names must match StoreInventoryRequest
        const payload: Record<string, string | number | File> = {
            sku: form.sku.trim(),
            name: form.name.trim(),
            price: Number(form.price),
            item_cost: Number(form.itemCost),
            quantity: Number.parseInt(form.quantity, 10),
            reorder_level: Number.parseInt(form.reorderLevel, 10),
        };

        // Typed name matches an existing one -> send its id, otherwise create a new one
        const category = findByName(categories, form.category);

        if (category) {
            payload.category_id = category.id;
        } else {
            payload.new_category_name = form.category.trim();
        }

        const supplier = findByName(suppliers, form.supplier);

        if (supplier) {
            payload.supplier_id = supplier.id;
        } else {
            payload.new_supplier_name = form.supplier.trim();
        }

        if (image) {
            payload.image = image.file;
        }

        router.post(store.url(), payload, {
            forceFormData: true, // needed for the image upload
            preserveScroll: true,
            onStart: () => setProcessing(true),
            onFinish: () => setProcessing(false),
            onSuccess: () => {
                toast.success(`${form.name.trim()} added to inventory.`);
                resetAll();
                onOpenChange(false);
            },
            onError: (serverErrors) => {
                setErrors({
                    sku: firstError(serverErrors, 'sku'),
                    name: firstError(serverErrors, 'name'),
                    category: firstError(
                        serverErrors,
                        'category_id',
                        'new_category_name',
                    ),
                    supplier: firstError(
                        serverErrors,
                        'supplier_id',
                        'new_supplier_name',
                    ),
                    quantity: firstError(serverErrors, 'quantity'),
                    price: firstError(serverErrors, 'price'),
                    itemCost: firstError(serverErrors, 'item_cost'),
                    reorderLevel: firstError(serverErrors, 'reorder_level'),
                });
                setImageError(firstError(serverErrors, 'image') ?? '');
                toast.error(
                    Object.values(serverErrors)[0] ??
                        'Could not add item. Check the form.',
                );
            },
        });
    }

    return (
        <Dialog open={open} onOpenChange={handleOpenChange}>
            <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
                <form onSubmit={handleSubmit} noValidate className="grid gap-4">
                    {/* Title */}
                    <DialogHeader>
                        <DialogTitle>Add item</DialogTitle>
                        <DialogDescription>
                            Enter the details of the new item or supply.
                        </DialogDescription>
                    </DialogHeader>

                    {/* SKU and name */}
                    <div className="grid gap-4 sm:grid-cols-2">
                        <Field label="SKU" htmlFor="item-sku" error={errors.sku}>
                            <Input
                                id="item-sku"
                                value={form.sku}
                                onChange={(e) => setField('sku', e.target.value)}
                                placeholder="TXN-10483"
                            />
                        </Field>
                        <Field label="Name" htmlFor="item-name" error={errors.name}>
                            <Input
                                id="item-name"
                                value={form.name}
                                onChange={(e) => setField('name', e.target.value)}
                                placeholder="Packaging Tape"
                            />
                        </Field>
                    </div>

                    {/* Category and supplier: pick an existing one or type a new name */}
                    <div className="grid gap-4 sm:grid-cols-2">
                        <Field
                            label="Category"
                            htmlFor="item-category"
                            error={errors.category}
                        >
                            <Input
                                id="item-category"
                                list="inventory-categories"
                                value={form.category}
                                onChange={(e) =>
                                    setField('category', e.target.value)
                                }
                                placeholder="Packaging"
                            />
                            <datalist id="inventory-categories">
                                {categories.map((c) => (
                                    <option key={c.id} value={c.name} />
                                ))}
                            </datalist>
                        </Field>
                        <Field
                            label="Supplier"
                            htmlFor="item-supplier"
                            error={errors.supplier}
                        >
                            <Input
                                id="item-supplier"
                                list="inventory-suppliers"
                                value={form.supplier}
                                onChange={(e) =>
                                    setField('supplier', e.target.value)
                                }
                            />
                            <datalist id="inventory-suppliers">
                                {suppliers.map((s) => (
                                    <option key={s.id} value={s.name} />
                                ))}
                            </datalist>
                        </Field>
                    </div>

                    {/* Quantity and reorder level */}
                    <div className="grid gap-4 sm:grid-cols-2">
                        <Field
                            label="Quantity"
                            htmlFor="item-quantity"
                            error={errors.quantity}
                        >
                            <Input
                                id="item-quantity"
                                inputMode="numeric"
                                value={form.quantity}
                                onChange={(e) =>
                                    setField('quantity', e.target.value)
                                }
                            />
                        </Field>
                        <Field
                            label="Reorder level"
                            htmlFor="item-reorder"
                            error={errors.reorderLevel}
                        >
                            <Input
                                id="item-reorder"
                                inputMode="numeric"
                                value={form.reorderLevel}
                                onChange={(e) =>
                                    setField('reorderLevel', e.target.value)
                                }
                            />
                        </Field>
                    </div>

                    {/* Selling price and cost */}
                    <div className="grid gap-4 sm:grid-cols-2">
                        <Field
                            label="Selling price (₱)"
                            htmlFor="item-price"
                            error={errors.price}
                        >
                            <Input
                                id="item-price"
                                inputMode="decimal"
                                value={form.price}
                                onChange={(e) => setField('price', e.target.value)}
                            />
                        </Field>
                        <Field
                            label="Cost per unit (₱)"
                            htmlFor="item-cost"
                            error={errors.itemCost}
                        >
                            <Input
                                id="item-cost"
                                inputMode="decimal"
                                value={form.itemCost}
                                onChange={(e) =>
                                    setField('itemCost', e.target.value)
                                }
                            />
                        </Field>
                    </div>

                    {/* Optional image with preview */}
                    <Field label="Image (optional)" htmlFor="item-image" error={imageError}>
                        <input
                            id="item-image"
                            ref={fileInputRef}
                            type="file"
                            accept="image/png,image/jpeg,image/webp"
                            onChange={handleImageChange}
                            className="block w-full text-sm text-muted-foreground file:mr-3 file:cursor-pointer file:rounded-md file:border-0 file:bg-muted file:px-3 file:py-2 file:text-sm file:font-medium file:text-foreground hover:file:bg-muted/70"
                        />
                        {image && (
                            <div className="flex items-center gap-3">
                                <img
                                    src={image.url}
                                    alt="Selected item preview"
                                    className="h-16 w-16 rounded-md border border-border bg-white object-cover"
                                />
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={removeImage}
                                >
                                    Remove image
                                </Button>
                            </div>
                        )}
                    </Field>

                    {/* Cancel and Add buttons */}
                    <DialogFooter>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => handleOpenChange(false)}
                        >
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            disabled={processing}
                            className="bg-blue-600 text-white hover:bg-blue-700 dark:bg-[#0b4fff] dark:hover:bg-[#2f6bff]"
                        >
                            {processing ? 'Saving...' : 'Add item'}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
