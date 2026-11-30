import { Link } from '@inertiajs/react';
import { ArrowRight } from 'lucide-react';
import { Panel } from '@/components/dashboard/panel';
import { index as inventoryIndex } from '@/routes/inventory';
import type { StockAlert } from '@/types/dashboard';

const GRID = 'grid grid-cols-[1.4fr_0.7fr_2fr_0.7fr] items-center gap-3';

// Bar color: red when out, orange when very low, yellow when low
function barColor(stock: number, ratio: number) {
    if (stock <= 0) {
        return '#ef1c1c';
    }

    return ratio < 0.5 ? '#f97316' : '#facc15';
}

// Items that are low or out of stock (the server sends the lowest ones first)
export function LowStockPanel({
    items: rows,
    total,
}: {
    items: StockAlert[];
    total: number;
}) {
    return (
        <Panel
            title="Low Stock Alert"
            action={
                rows.length > 0 && (
                    <span className="rounded-full bg-red-100 px-2.5 py-0.5 text-[10px] font-semibold text-red-700 dark:bg-red-950 dark:text-red-300">
                        ACTION NEEDED
                    </span>
                )
            }
        >
            {rows.length === 0 ? (
                <p className="py-10 text-center text-sm text-muted-foreground">
                    Nothing to reorder. Every item is above its reorder level.
                </p>
            ) : (
                <div className="grid gap-3 text-xs">
                    {/* Column headers */}
                    <div
                        className={`${GRID} text-[10px] font-semibold tracking-wide text-muted-foreground uppercase`}
                    >
                        <span>Item</span>
                        <span>Stocks left</span>
                        <span>Stock vs reorder level</span>
                        <span className="text-right">Reorder at</span>
                    </div>

                    {/* One row per item */}
                    {rows.map((item) => {
                        const ratio =
                            item.reorder > 0
                                ? Math.min(1, Math.max(0, item.stock / item.reorder))
                                : 0;
                        const out = item.stock <= 0;

                        return (
                            <div key={`${item.sku}-${item.name}`} className={GRID}>
                                <span className="truncate font-medium">
                                    {item.name}
                                </span>
                                <span>{item.stock}</span>
                                <div className="h-2.5 rounded-sm bg-muted dark:bg-white/10">
                                    <div
                                        className="h-full rounded-sm"
                                        style={{
                                            width: out ? '6px' : `${Math.max(ratio * 100, 4)}%`,
                                            backgroundColor: barColor(item.stock, ratio),
                                        }}
                                    />
                                </div>
                                <span className="text-right text-muted-foreground">
                                    {item.reorder}
                                </span>
                            </div>
                        );
                    })}

                    {total > rows.length && (
                        <p className="text-[11px] text-muted-foreground">
                            Showing {rows.length} of {total} items to reorder
                        </p>
                    )}
                </div>
            )}

            {/* Link to the inventory page */}
            <div className="mt-5 flex justify-end">
                <Link
                    href={inventoryIndex()}
                    className="inline-flex items-center gap-1 text-xs font-medium hover:underline"
                >
                    Open inventory
                    <ArrowRight className="h-3.5 w-3.5" />
                </Link>
            </div>
        </Panel>
    );
}
