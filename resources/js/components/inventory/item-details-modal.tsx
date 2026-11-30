import { Package } from 'lucide-react';
import type { ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { pesoExact, statusStyles } from '@/lib/inventory-utils';
import type { InventoryItem } from '@/types/inventory';

// One label and value line in the details list
function Row({ label, children }: { label: string; children: ReactNode }) {
    return (
        <div className="flex items-center justify-between gap-4 border-b border-border py-2 text-sm last:border-b-0 dark:border-white/5">
            <dt className="text-muted-foreground">{label}</dt>
            <dd className="text-right font-medium">{children}</dd>
        </div>
    );
}

// Details dialog for one item
export function ItemDetailsModal({
    item,
    onClose,
}: {
    item: InventoryItem | null;
    onClose: () => void;
}) {
    const status = item ? statusStyles[item.stock_status] : null;
    const cost = item ? Number(item.item_cost) : 0;

    return (
        <Dialog
            open={item !== null}
            onOpenChange={(open) => {
                if (!open) {
                    onClose();
                }
            }}
        >
            <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
                {/* Title */}
                <DialogHeader>
                    <DialogTitle>{item?.name ?? 'Item details'}</DialogTitle>
                    <DialogDescription>
                        Full details of this item.
                    </DialogDescription>
                </DialogHeader>

                {item && status && (
                    <div className="grid gap-4">
                        {/* Image, name, SKU, and status badge */}
                        <div className="flex items-center gap-4">
                            {item.image_path ? (
                                <img
                                    src={`/storage/${item.image_path}`}
                                    alt={item.name}
                                    className="h-20 w-20 rounded-lg border border-border bg-white object-cover dark:border-transparent"
                                />
                            ) : (
                                <div className="flex h-20 w-20 items-center justify-center rounded-lg border border-border bg-muted text-muted-foreground dark:border-transparent dark:bg-white dark:text-slate-600">
                                    <Package className="h-8 w-8" />
                                </div>
                            )}
                            <div>
                                <p className="text-lg font-semibold">{item.name}</p>
                                <p className="text-sm text-muted-foreground">
                                    {item.sku}
                                </p>
                                <span
                                    className={`mt-1 inline-block rounded-full px-2.5 py-0.5 text-[11px] font-medium ${status.className}`}
                                >
                                    {status.label}
                                </span>
                            </div>
                        </div>

                        {/* Item fields (only what the backend sends) */}
                        <dl>
                            <Row label="Category">{item.category ?? 'Not set'}</Row>
                            <Row label="Quantity">{item.quantity}</Row>
                            <Row label="Reorder level">{item.reorder_level}</Row>
                            <Row label="Unit cost">{pesoExact.format(cost)}</Row>
                            <Row label="Stock value">
                                {pesoExact.format(cost * item.quantity)}
                            </Row>
                            <Row label="Supplier">{item.supplier ?? 'Not set'}</Row>
                            <Row label="Date added">{item.date_added ?? '-'}</Row>
                        </dl>
                    </div>
                )}

                {/* Close button */}
                <DialogFooter>
                    <Button type="button" variant="outline" onClick={onClose}>
                        Close
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
