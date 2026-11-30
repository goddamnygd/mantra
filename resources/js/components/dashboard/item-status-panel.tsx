import { Panel } from '@/components/dashboard/panel';
import { pesoExact } from '@/lib/inventory-utils';
import type { BestSeller, Receipt } from '@/types/dashboard';

// Best sellers (bars scaled to the top sales amount) and latest receipts
export function ItemStatusPanel({
    bestSellers,
    receipts,
    until,
}: {
    bestSellers: BestSeller[];
    receipts: Receipt[];
    until: string;
}) {
    const max = Math.max(0, ...bestSellers.map((p) => p.revenue));

    return (
        <Panel title="Item Status">
            <div className="flex flex-col gap-6 sm:flex-row">
                <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold">Best sellers</p>
                    <p className="mb-3 text-[11px] text-muted-foreground">
                        Top 5 by sales in this range
                    </p>

                    {bestSellers.length === 0 ? (
                        <p className="text-xs text-muted-foreground">
                            No sales in this date range.
                        </p>
                    ) : (
                        <ul className="grid gap-3">
                            {bestSellers.map((product) => (
                                <li key={`${product.sku}-${product.name}`}>
                                    <div className="mb-1 flex justify-between gap-2 text-xs">
                                        <span className="truncate">{product.name}</span>
                                        <span className="shrink-0 text-muted-foreground">
                                            {product.quantity} sold ·{' '}
                                            {pesoExact.format(product.revenue)}
                                        </span>
                                    </div>
                                    <div className="h-2.5 rounded-sm bg-slate-200 dark:bg-white/10">
                                        <div
                                            className="h-full rounded-sm bg-green-500"
                                            style={{
                                                width: `${max > 0 ? (product.revenue / max) * 100 : 0}%`,
                                            }}
                                        />
                                    </div>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>

                <div className="hidden w-px bg-border sm:block dark:bg-white/10" />

                <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold">Recent receipts</p>
                    <p className="mb-3 text-[11px] text-muted-foreground">
                        Latest up to {until}
                    </p>

                    {receipts.length === 0 ? (
                        <p className="text-xs text-muted-foreground">
                            No receipts yet.
                        </p>
                    ) : (
                        <ul className="grid gap-3">
                            {receipts.map((receipt) => (
                                <li
                                    key={receipt.id}
                                    className="flex justify-between gap-3 text-xs"
                                >
                                    <div className="min-w-0">
                                        <p className="font-medium">{receipt.id}</p>
                                        <p className="text-[11px] text-muted-foreground">
                                            {receipt.time} · {receipt.items}{' '}
                                            {receipt.items === 1 ? 'item' : 'items'} ·{' '}
                                            {receipt.payment}
                                        </p>
                                    </div>
                                    <span className="shrink-0 font-semibold">
                                        {pesoExact.format(receipt.amount)}
                                    </span>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
            </div>
        </Panel>
    );
}
