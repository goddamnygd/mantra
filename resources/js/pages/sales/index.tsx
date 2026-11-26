import { router } from '@inertiajs/react';
import {
    Banknote,
    CreditCard,
    FileText,
    Printer,
    Repeat,
    Search,
    DollarSign,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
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
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { index, refund, show } from '@/routes/sales';

/* ---------- types ---------- */

type Transaction = {
    id: number;
    reference: string;
    customer: string;
    payment_method: string | null;
    amount: number;
    status: string;
    date: string | null;
};

type Summary = {
    sales_total: number;
    transaction_count: number;
    completed_count: number;
    refund_total: number;
    refund_count: number;
};

type Paginated<T> = {
    data: T[];
    total: number;
    from: number | null;
    to: number | null;
    prev_page_url: string | null;
    next_page_url: string | null;
};

type Receipt = {
    reference: string;
    customer: string;
    date: string | null;
    payment_method: string | null;
    status: string;
    total: number;
    items: { name: string | null; quantity: number; sub_total: number }[];
};

type Props = {
    summary: Summary;
    transactions: Paginated<Transaction>;
    filters: { period: string; search: string | null };
    periods: string[];
    refundReasons: string[];
};

/* ---------- helpers ---------- */

const periodLabels: Record<string, string> = {
    today: 'Today',
    last_7_days: 'Last 7 Days',
    last_30_days: 'Last 30 Days',
};

const periodLabel = (key: string) =>
    periodLabels[key] ??
    key.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());

const peso = (value: number) =>
    '₱' +
    new Intl.NumberFormat('en-PH', {
        minimumFractionDigits: 0,
        maximumFractionDigits: 2,
    }).format(value);

function StatusBadge({ status }: { status: string }) {
    const completed = status === 'completed';

    return (
        <Badge
            variant="outline"
            className={
                completed
                    ? 'border-transparent bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-400'
                    : 'border-transparent bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-400'
            }
        >
            {completed ? 'Completed' : 'Refunded'}
        </Badge>
    );
}

function PaymentCell({ method }: { method: string | null }) {
    const Icon = method?.toLowerCase() === 'cash' ? DollarSign : CreditCard;

    return (
        <span className="flex items-center gap-2">
            <Icon className="size-4 text-muted-foreground" />
            {method ?? '-'}
        </span>
    );
}

/* ---------- page ---------- */

export default function Sales({
    summary,
    transactions,
    filters,
    periods,
    refundReasons,
}: Props) {
    const currentPeriod = periodLabel(filters.period);

    /* filters: period tabs + search */
    const [search, setSearch] = useState(filters.search ?? '');
    const firstRender = useRef(true);

    const visit = (params: { period?: string; search?: string }) => {
        router.get(
            index().url,
            {
                period: params.period ?? filters.period,
                search: (params.search ?? search) || undefined,
            },
            {
                preserveState: true,
                preserveScroll: true,
                replace: true,
                only: ['summary', 'transactions', 'filters'],
            },
        );
    };

    useEffect(() => {
        if (firstRender.current) {
            firstRender.current = false;

            return;
        }

        const timer = setTimeout(() => visit({ search }), 300);

        return () => clearTimeout(timer);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [search]);

    const goToPage = (url: string | null) => {
        if (!url) {
            return;
        }

        router.get(url, {}, { preserveState: true, preserveScroll: true });
    };

    /* receipt modal */
    const [receiptId, setReceiptId] = useState<number | null>(null);
    const [receipt, setReceipt] = useState<Receipt | null>(null);
    const [receiptLoading, setReceiptLoading] = useState(false);
    const printRef = useRef<HTMLDivElement>(null);

    const openReceipt = async (id: number) => {
        setReceiptId(id);
        setReceipt(null);
        setReceiptLoading(true);

        try {
            const res = await fetch(show.url(id), {
                headers: {
                    Accept: 'application/json',
                    'X-Requested-With': 'XMLHttpRequest',
                },
            });

            setReceipt(await res.json());
        } finally {
            setReceiptLoading(false);
        }
    };

    const printReceipt = () => {
        const win = window.open('', '_blank', 'width=420,height=640');

        if (!win || !printRef.current) {
            return;
        }

        win.document.write(
            `<html><head><title>${receipt?.reference ?? 'Receipt'}</title>
            <style>
              body{font-family:system-ui,sans-serif;padding:24px;color:#111}
              .row{display:flex;justify-content:space-between;margin:6px 0}
              .muted{color:#666;font-size:13px}
              .total{font-size:22px;font-weight:700}
              hr{border:none;border-top:1px dashed #ccc;margin:14px 0}
            </style></head><body>${printRef.current.innerHTML}</body></html>`,
        );
        win.document.close();
        win.focus();
        win.print();
        win.close();
    };

    /* refund modal */
    const [refundTarget, setRefundTarget] = useState<Transaction | null>(null);
    const [reason, setReason] = useState(refundReasons[0] ?? '');
    const [refundError, setRefundError] = useState<string | null>(null);
    const [refunding, setRefunding] = useState(false);

    const openRefund = (transaction: Transaction) => {
        setRefundTarget(transaction);
        setReason(refundReasons[0] ?? '');
        setRefundError(null);
    };

    const submitRefund = () => {
        if (!refundTarget) {
            return;
        }

        router.post(
            refund.url(refundTarget.id),
            { reason },
            {
                preserveScroll: true,
                onStart: () => setRefunding(true),
                onSuccess: () => setRefundTarget(null),
                onError: (errors) =>
                    setRefundError(errors.refund ?? errors.reason ?? 'Refund failed.'),
                onFinish: () => setRefunding(false),
            },
        );
    };

    return (
        <div className="flex flex-col gap-6 p-4 md:p-6">
            {/* header + period tabs */}
            <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Sales</h1>
                    <p className="text-muted-foreground">
                        Manage your transactions, receipts and refunds
                    </p>
                </div>

                <div className="flex gap-1 rounded-lg bg-muted p-1">
                    {periods.map((key) => (
                        <Button
                            key={key}
                            size="sm"
                            variant={filters.period === key ? 'default' : 'ghost'}
                            onClick={() => visit({ period: key })}
                        >
                            {periodLabel(key)}
                        </Button>
                    ))}
                </div>
            </div>

            {/* summary cards */}
            <div className="grid gap-4 md:grid-cols-3">
                <Card>
                    <CardContent className="flex flex-col gap-3 pt-6">
                        <div className="flex items-start justify-between">
                            <div className="flex size-10 items-center justify-center rounded-lg bg-blue-100 text-blue-600 dark:bg-blue-950 dark:text-blue-400">
                                <DollarSign className="size-5" />
                            </div>
                            <span className="text-xs text-muted-foreground">
                                {currentPeriod}
                            </span>
                        </div>
                        <div>
                            <p className="text-sm text-muted-foreground">Sales Total</p>
                            <p className="text-3xl font-bold">{peso(summary.sales_total)}</p>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardContent className="flex flex-col gap-3 pt-6">
                        <div className="flex items-start justify-between">
                            <div className="flex size-10 items-center justify-center rounded-lg bg-blue-100 text-blue-600 dark:bg-blue-950 dark:text-blue-400">
                                <FileText className="size-5" />
                            </div>
                            <span className="text-xs text-muted-foreground">
                                {currentPeriod}
                            </span>
                        </div>
                        <div>
                            <p className="text-sm text-muted-foreground">
                                Transaction Count
                            </p>
                            <p className="text-3xl font-bold">
                                {summary.transaction_count}
                            </p>
                            <p className="text-xs font-medium text-blue-600 dark:text-blue-400">
                                {summary.completed_count} Completed
                            </p>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardContent className="flex flex-col gap-3 pt-6">
                        <div className="flex items-start justify-between">
                            <div className="flex size-10 items-center justify-center rounded-lg bg-red-100 text-red-600 dark:bg-red-950 dark:text-red-400">
                                <Repeat className="size-5" />
                            </div>
                            <span className="text-xs text-muted-foreground">
                                {currentPeriod}
                            </span>
                        </div>
                        <div>
                            <p className="text-sm text-muted-foreground">Refunds</p>
                            <p className="text-3xl font-bold">{peso(summary.refund_total)}</p>
                            <p className="text-xs font-medium text-blue-600 dark:text-blue-400">
                                {summary.refund_count} Refund
                                {summary.refund_count === 1 ? '' : 's'}
                            </p>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* transactions table */}
            <Card>
                <CardContent className="flex flex-col gap-4 pt-6">
                    <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                        <div>
                            <h2 className="font-semibold">Transactions</h2>
                            <p className="text-xs text-muted-foreground">
                                {transactions.total} record
                                {transactions.total === 1 ? '' : 's'} in view
                            </p>
                        </div>

                        <div className="relative w-full md:w-72">
                            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                            <Input
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Search customer, TXN..."
                                className="pl-9"
                            />
                        </div>
                    </div>

                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Transaction</TableHead>
                                <TableHead>Customer</TableHead>
                                <TableHead>Payment</TableHead>
                                <TableHead>Amount</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {transactions.data.length === 0 && (
                                <TableRow>
                                    <TableCell
                                        colSpan={6}
                                        className="py-10 text-center text-muted-foreground"
                                    >
                                        No transactions found.
                                    </TableCell>
                                </TableRow>
                            )}

                            {transactions.data.map((t) => (
                                <TableRow key={t.id}>
                                    <TableCell>
                                        <div className="font-semibold">{t.reference}</div>
                                        <div className="text-xs text-muted-foreground">
                                            {t.date}
                                        </div>
                                    </TableCell>
                                    <TableCell>{t.customer}</TableCell>
                                    <TableCell>
                                        <PaymentCell method={t.payment_method} />
                                    </TableCell>
                                    <TableCell className="font-semibold">
                                        {peso(t.amount)}
                                    </TableCell>
                                    <TableCell>
                                        <StatusBadge status={t.status} />
                                    </TableCell>
                                    <TableCell>
                                        <div className="flex justify-end gap-2">
                                            <Button
                                                size="icon"
                                                variant="ghost"
                                                title="View receipt"
                                                className="bg-blue-100 text-blue-600 hover:bg-blue-200 dark:bg-blue-950 dark:text-blue-400"
                                                onClick={() => openReceipt(t.id)}
                                            >
                                                <FileText className="size-4" />
                                            </Button>

                                            {t.status === 'completed' && (
                                                <Button
                                                    size="icon"
                                                    variant="ghost"
                                                    title="Refund"
                                                    className="bg-red-100 text-red-600 hover:bg-red-200 dark:bg-red-950 dark:text-red-400"
                                                    onClick={() => openRefund(t)}
                                                >
                                                    <Repeat className="size-4" />
                                                </Button>
                                            )}
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>

                    {/* pagination */}
                    {(transactions.prev_page_url || transactions.next_page_url) && (
                        <div className="flex items-center justify-between">
                            <span className="text-sm text-muted-foreground">
                                Showing {transactions.from}-{transactions.to} of{' '}
                                {transactions.total}
                            </span>
                            <div className="flex gap-2">
                                <Button
                                    size="sm"
                                    variant="outline"
                                    disabled={!transactions.prev_page_url}
                                    onClick={() => goToPage(transactions.prev_page_url)}
                                >
                                    Previous
                                </Button>
                                <Button
                                    size="sm"
                                    variant="outline"
                                    disabled={!transactions.next_page_url}
                                    onClick={() => goToPage(transactions.next_page_url)}
                                >
                                    Next
                                </Button>
                            </div>
                        </div>
                    )}
                </CardContent>
            </Card>

            {/* receipt modal */}
            <Dialog
                open={receiptId !== null}
                onOpenChange={(open) => !open && setReceiptId(null)}
            >
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle className="sr-only">Receipt</DialogTitle>
                        <DialogDescription className="sr-only">
                            Transaction receipt details
                        </DialogDescription>
                    </DialogHeader>

                    {receiptLoading && (
                        <p className="py-10 text-center text-sm text-muted-foreground">
                            Loading receipt...
                        </p>
                    )}

                    {receipt && (
                        <>
                            <div ref={printRef} className="flex flex-col gap-4">
                                <div className="flex items-center gap-3">
                                    <div>
                                        <p className="text-xs font-medium text-blue-600 dark:text-blue-400">
                                            Receipt
                                        </p>
                                        <p className="text-lg font-bold">{receipt.reference}</p>
                                    </div>
                                    <Button
                                        size="icon"
                                        variant="ghost"
                                        title="Print receipt"
                                        className="bg-green-100 text-green-700 hover:bg-green-200 dark:bg-green-950 dark:text-green-400"
                                        onClick={printReceipt}
                                    >
                                        <Printer className="size-4" />
                                    </Button>
                                </div>

                                <div className="row flex justify-between text-sm text-muted-foreground">
                                    <span>{receipt.customer}</span>
                                    <span>{receipt.date}</span>
                                </div>

                                <hr className="border-dashed" />

                                <div className="flex flex-col gap-2 text-sm">
                                    {receipt.items.map((item, i) => (
                                        <div key={i} className="row flex justify-between">
                                            <span className="text-muted-foreground">
                                                {item.quantity} x {item.name}
                                            </span>
                                            <span className="font-semibold">
                                                {peso(item.sub_total)}
                                            </span>
                                        </div>
                                    ))}
                                </div>

                                <hr className="border-dashed" />

                                <div className="row flex items-end justify-between">
                                    <div className="flex flex-col gap-1 text-sm text-muted-foreground">
                                        <span>Paid via {receipt.payment_method ?? '-'}</span>
                                        <StatusBadge status={receipt.status} />
                                    </div>
                                    <div className="text-right">
                                        <p className="muted text-sm text-muted-foreground">
                                            Total
                                        </p>
                                        <p className="total text-2xl font-bold">
                                            {peso(receipt.total)}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </>
                    )}
                </DialogContent>
            </Dialog>

            {/* refund modal */}
            <Dialog
                open={refundTarget !== null}
                onOpenChange={(open) => !open && setRefundTarget(null)}
            >
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Refund</DialogTitle>
                        <DialogDescription className="sr-only">
                            Refund this transaction
                        </DialogDescription>
                    </DialogHeader>

                    {refundTarget && (
                        <div className="flex flex-col gap-5">
                            <div className="rounded-lg bg-red-50 p-4 text-red-800 dark:bg-red-950 dark:text-red-300">
                                <p className="text-sm">Amount</p>
                                <p className="text-2xl font-bold">
                                    {peso(refundTarget.amount)}
                                </p>
                                <p className="text-xs">
                                    {refundTarget.reference} - {refundTarget.customer}
                                </p>
                            </div>

                            <div className="flex flex-col gap-2">
                                <Label>Reason</Label>
                                <Select value={reason} onValueChange={setReason}>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select a reason" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {refundReasons.map((r) => (
                                            <SelectItem key={r} value={r}>
                                                {r}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>

                            {refundError && (
                                <p className="text-sm text-red-600">{refundError}</p>
                            )}

                            <DialogFooter className="gap-2 sm:justify-between">
                                <Button
                                    variant="ghost"
                                    className="flex-1"
                                    onClick={() => setRefundTarget(null)}
                                >
                                    Cancel
                                </Button>
                                <Button
                                    variant="destructive"
                                    className="flex-1"
                                    disabled={refunding || !reason}
                                    onClick={submitRefund}
                                >
                                    {refunding ? 'Refunding...' : 'Refund'}
                                </Button>
                            </DialogFooter>
                        </div>
                    )}
                </DialogContent>
            </Dialog>
        </div>
    );
}

Sales.layout = {
    breadcrumbs: [{ title: 'Sales', href: index() }],
};