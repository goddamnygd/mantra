import { Head, router, usePage } from '@inertiajs/react';
import { CreditCard, MinusCircle, PlusCircle, ShoppingCart, Trash2, User } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';

// Adjust to your layout path.
import AppLayout from '@/layouts/app-layout';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

/* ------------------------------------------------------------------ */
/* Types + helpers                                                     */
/* ------------------------------------------------------------------ */

interface CartItem {
    id: number;
    product_id: number;
    name: string | null;
    quantity: number;
    unit_price: string;
    sub_total: string;
}

interface Cart {
    id: number;
    customer: { id: number; name: string } | null;
    items: CartItem[];
    subtotal: string;
    taxes: string;
    total: string;
}

interface Product {
    product_id: number;
    name: string;
    price: string;
    image_path: string | null;
    stock: number;
}

interface HeldCart {
    id: number;
    total_amount: string;
    hold_until: string | null;
}

interface Customer {
    id: number;
    name: string;
    contact_number: string | null;
}

interface PaymentMethod {
    id: number;
    name: string;
}

interface PaymentSelection {
    payment_method_id: number;
    method_name: string;
    amount: string;
    reference_no: string;
}

interface PageProps {
    cart: Cart;
    bestSelling: Product[];
    heldCarts: HeldCart[];
    customers: Customer[];
    paymentMethods: PaymentMethod[];
    errors: Record<string, string>;
    [key: string]: unknown;
}

const peso = new Intl.NumberFormat('en-PH', {
    style: 'currency',
    currency: 'PHP',
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
});
const formatPeso = (v: string | number) => peso.format(Number(v));

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */

export default function PosIndex() {
    const { cart, bestSelling, heldCarts, customers, paymentMethods, errors } = usePage<PageProps>().props;

    // dialogs
    const [customerOpen, setCustomerOpen] = useState(false);
    const [paymentOpen, setPaymentOpen] = useState(false);

    // customer search
    const [customerQuery, setCustomerQuery] = useState('');

    // payment dialog fields
    const [methodId, setMethodId] = useState<number | null>(null);
    const [amount, setAmount] = useState('');
    const [reference, setReference] = useState('');

    // confirmed payment
    const [payment, setPayment] = useState<PaymentSelection | null>(null);

    const [adding, setAdding] = useState(false);
    const [processing, setProcessing] = useState(false);

    const cartIsEmpty = cart.items.length === 0;
    const request = { preserveScroll: true, preserveState: true } as const;

    // Re-confirm payment whenever the total changes.
    useEffect(() => {
        setPayment(null);
    }, [cart.total, cart.id]);

    /* ---------- derived ---------- */

    const filteredCustomers = useMemo(() => {
        const q = customerQuery.trim().toLowerCase();
        if (!q) return customers;
        return customers.filter((c) => c.name.toLowerCase().includes(q) || c.contact_number?.includes(q));
    }, [customers, customerQuery]);

    const selectedMethod = paymentMethods.find((m) => m.id === methodId) ?? null;
    const isCash = selectedMethod?.name.toLowerCase() === 'cash';
    const tendered = Number(amount) || 0;
    const change = Math.max(0, tendered - Number(cart.total));
    const paymentValid =
        !!selectedMethod && tendered >= Number(cart.total) && (isCash || reference.trim().length > 0);

    const canCheckout = !cartIsEmpty && payment !== null && Number(payment.amount) >= Number(cart.total);
    const errorMessage = errors?.pos ?? errors?.checkout ?? errors?.product_id ?? errors?.quantity;

    /* ---------- actions (PosController) ---------- */

    const addItem = (productId: number) => {
        setAdding(true);
        router.post('/pos/cart/items', { product_id: productId, quantity: 1 }, { ...request, onFinish: () => setAdding(false) });
    };

    const changeQty = (item: CartItem, quantity: number) => {
        if (quantity < 1) return;
        router.patch(`/pos/cart/items/${item.id}`, { quantity }, request);
    };

    const removeItem = (item: CartItem) => router.delete(`/pos/cart/items/${item.id}`, request);

    const selectCustomer = (customerId: number | null) => {
        router.post('/pos/cart/customer', { customer_id: customerId }, request);
        setCustomerOpen(false);
    };

    const holdCart = () => router.post('/pos/cart/hold', { minutes: 60 }, request);
    const resumeCart = (id: number) => router.post(`/pos/cart/${id}/resume`, {}, request);

    const clearCart = () => {
        if (confirm('Clear all items from this cart?')) router.delete('/pos/cart', request);
    };

    const openPaymentDialog = () => {
        setMethodId(payment?.payment_method_id ?? null);
        setAmount(payment?.amount ?? cart.total);
        setReference(payment?.reference_no ?? '');
        setPaymentOpen(true);
    };

    const confirmPayment = () => {
        if (!selectedMethod || !paymentValid) return;
        setPayment({
            payment_method_id: selectedMethod.id,
            method_name: selectedMethod.name,
            amount: isCash ? amount : cart.total,
            reference_no: isCash ? '' : reference.trim(),
        });
        setPaymentOpen(false);
    };

    const checkout = () => {
        if (!payment || !canCheckout) return;

        router.post(
            '/pos/checkout',
            {
                payments: [
                    {
                        payment_method_id: payment.payment_method_id,
                        amount: payment.amount,
                        reference_no: payment.reference_no || null,
                    },
                ],
            },
            {
                preserveScroll: true,
                onStart: () => setProcessing(true),
                onFinish: () => setProcessing(false),
                onSuccess: () => setPayment(null),
            },
        );
    };

    /* ---------- render ---------- */

    return (
        <AppLayout>
            <Head title="POS" />

            <div className="grid min-h-[calc(100vh-4rem)] grid-cols-1 lg:grid-cols-[1fr_360px]">
                {/* ============ Products ============ */}
                <main className="space-y-6 overflow-y-auto bg-muted/30 p-6">
                    <div>
                        <h1 className="text-3xl font-bold">POS</h1>
                        <p className="text-muted-foreground">Quickly make transactions and manage carts</p>
                    </div>

                    {errorMessage && (
                        <div
                            role="alert"
                            className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive"
                        >
                            {errorMessage}
                        </div>
                    )}

                    {heldCarts.length > 0 && (
                        <Card>
                            <CardHeader className="pb-2">
                                <CardTitle className="text-sm">Held carts</CardTitle>
                            </CardHeader>
                            <CardContent className="flex flex-wrap gap-2">
                                {heldCarts.map((h) => (
                                    <Button key={h.id} variant="outline" size="sm" onClick={() => resumeCart(h.id)}>
                                        Cart #{h.id} · {formatPeso(h.total_amount)}
                                    </Button>
                                ))}
                            </CardContent>
                        </Card>
                    )}

                    <Card>
                        <CardHeader>
                            <Badge className="w-fit bg-sky-100 text-sky-700 hover:bg-sky-100">Best Selling Items</Badge>
                        </CardHeader>
                        <CardContent>
                            {bestSelling.length === 0 ? (
                                <p className="py-10 text-center text-sm text-muted-foreground">No products available.</p>
                            ) : (
                                <div className="grid grid-cols-2 gap-6 sm:grid-cols-3">
                                    {bestSelling.map((p) => {
                                        const out = p.stock <= 0;
                                        return (
                                            <div key={p.product_id} className={`flex flex-col gap-2 ${out ? 'opacity-50' : ''}`}>
                                                <div className="relative aspect-square overflow-hidden rounded-md bg-muted">
                                                    {p.image_path ? (
                                                        <img
                                                            src={`/storage/${p.image_path}`}
                                                            alt={p.name}
                                                            className="h-full w-full object-cover"
                                                            loading="lazy"
                                                        />
                                                    ) : (
                                                        <div className="flex h-full items-center justify-center text-xs text-muted-foreground">
                                                            No image
                                                        </div>
                                                    )}
                                                    <button
                                                        type="button"
                                                        onClick={() => addItem(p.product_id)}
                                                        disabled={adding || out}
                                                        aria-label={`Add ${p.name} to cart`}
                                                        className="absolute top-1 right-1 rounded-full bg-background/90 p-0.5 shadow transition hover:scale-110 disabled:cursor-not-allowed disabled:hover:scale-100"
                                                    >
                                                        <PlusCircle className="size-5" />
                                                    </button>
                                                </div>
                                                <div className="flex items-start justify-between gap-2 text-xs">
                                                    <span className="line-clamp-2 font-medium">{p.name}</span>
                                                    <span className="shrink-0 font-semibold">{formatPeso(p.price)}</span>
                                                </div>
                                                {out && <span className="text-[10px] font-medium text-destructive">Out of stock</span>}
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </main>

                {/* ============ Cart ============ */}
                <aside className="flex h-full flex-col gap-4 border-l bg-background p-4">
                    <h2 className="flex items-center justify-center gap-2 text-lg font-semibold">
                        Cart Details <ShoppingCart className="size-5" />
                    </h2>

                    <div className="flex-1 overflow-y-auto">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead className="text-xs">Product</TableHead>
                                    <TableHead className="text-center text-xs">Quantity</TableHead>
                                    <TableHead className="text-right text-xs">Amount</TableHead>
                                    <TableHead className="text-right text-xs">Action</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {cart.items.map((item) => (
                                    <TableRow key={item.id} className="text-xs">
                                        <TableCell className="font-medium">{item.name}</TableCell>
                                        <TableCell>
                                            <div className="flex items-center justify-center gap-1">
                                                <button
                                                    type="button"
                                                    aria-label="Decrease quantity"
                                                    disabled={item.quantity <= 1}
                                                    onClick={() => changeQty(item, item.quantity - 1)}
                                                    className="disabled:opacity-30"
                                                >
                                                    <MinusCircle className="size-4" />
                                                </button>
                                                <span className="w-5 text-center">{item.quantity}</span>
                                                <button
                                                    type="button"
                                                    aria-label="Increase quantity"
                                                    onClick={() => changeQty(item, item.quantity + 1)}
                                                >
                                                    <PlusCircle className="size-4" />
                                                </button>
                                            </div>
                                        </TableCell>
                                        <TableCell className="text-right">{formatPeso(item.sub_total)}</TableCell>
                                        <TableCell className="text-right">
                                            <button
                                                type="button"
                                                aria-label={`Remove ${item.name}`}
                                                onClick={() => removeItem(item)}
                                                className="text-destructive"
                                            >
                                                <Trash2 className="size-4" />
                                            </button>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>

                        {cartIsEmpty && (
                            <p className="py-10 text-center text-sm text-muted-foreground">
                                Cart is empty. Tap the + on a product to add it.
                            </p>
                        )}
                    </div>

                    <dl className="space-y-1 border-t pt-3 text-xs">
                        <div className="flex justify-between">
                            <dt>Subtotal</dt>
                            <dd>{formatPeso(cart.subtotal)}</dd>
                        </div>
                        <div className="flex justify-between">
                            <dt>Taxes</dt>
                            <dd>{formatPeso(cart.taxes)}</dd>
                        </div>
                        <div className="flex justify-between border-t pt-2 text-sm font-bold">
                            <dt>Total</dt>
                            <dd>{formatPeso(cart.total)}</dd>
                        </div>
                    </dl>

                    <div className="flex flex-col items-center gap-2">
                        <Button size="sm" className="w-48" onClick={() => setCustomerOpen(true)}>
                            {cart.customer ? cart.customer.name : 'Select Customer'}
                            <User className="size-4" />
                        </Button>

                        <Button size="sm" className="w-48" onClick={openPaymentDialog} disabled={cartIsEmpty}>
                            {payment ? payment.method_name : 'Select Payment Type'}
                            <CreditCard className="size-4" />
                        </Button>

                        <Button
                            className="w-48 bg-green-500 font-bold text-black hover:bg-green-600"
                            disabled={!canCheckout || processing}
                            onClick={checkout}
                        >
                            {processing ? 'Processing…' : 'Checkout'}
                        </Button>

                        <div className="flex gap-4 text-xs">
                            <button type="button" className="underline disabled:opacity-40" disabled={cartIsEmpty} onClick={holdCart}>
                                Hold cart
                            </button>
                            <button
                                type="button"
                                className="text-destructive underline disabled:opacity-40"
                                disabled={cartIsEmpty}
                                onClick={clearCart}
                            >
                                Clear cart
                            </button>
                        </div>
                    </div>
                </aside>
            </div>

            {/* ============ Customer dialog ============ */}
            <Dialog open={customerOpen} onOpenChange={setCustomerOpen}>
                <DialogContent className="max-w-md">
                    <DialogHeader>
                        <DialogTitle>Select Customer</DialogTitle>
                    </DialogHeader>

                    <Input
                        placeholder="Search name or number…"
                        value={customerQuery}
                        onChange={(e) => setCustomerQuery(e.target.value)}
                    />

                    <ul className="max-h-64 divide-y overflow-y-auto rounded-md border">
                        <li>
                            <button
                                type="button"
                                className="w-full px-3 py-2 text-left text-sm hover:bg-muted"
                                onClick={() => selectCustomer(null)}
                            >
                                Walk-in customer
                            </button>
                        </li>
                        {filteredCustomers.map((c) => (
                            <li key={c.id}>
                                <button
                                    type="button"
                                    className={`w-full px-3 py-2 text-left text-sm hover:bg-muted ${
                                        cart.customer?.id === c.id ? 'bg-muted font-semibold' : ''
                                    }`}
                                    onClick={() => selectCustomer(c.id)}
                                >
                                    {c.name}
                                    {c.contact_number && (
                                        <span className="ml-2 text-xs text-muted-foreground">{c.contact_number}</span>
                                    )}
                                </button>
                            </li>
                        ))}
                        {filteredCustomers.length === 0 && (
                            <li className="px-3 py-4 text-center text-sm text-muted-foreground">No customers found.</li>
                        )}
                    </ul>
                </DialogContent>
            </Dialog>

            {/* ============ Payment dialog ============ */}
            <Dialog open={paymentOpen} onOpenChange={setPaymentOpen}>
                <DialogContent className="max-w-md">
                    <DialogHeader>
                        <DialogTitle>Select Payment Type</DialogTitle>
                    </DialogHeader>

                    <div className="space-y-1">
                        <Label>Payment type</Label>
                        <Select
                            value={methodId ? String(methodId) : undefined}
                            onValueChange={(value) => {
                                setMethodId(Number(value));
                                setAmount(cart.total);
                                setReference('');
                            }}
                        >
                            <SelectTrigger className="w-full">
                                <SelectValue placeholder="Select payment type" />
                            </SelectTrigger>
                            <SelectContent>
                                {paymentMethods.map((m) => (
                                    <SelectItem key={m.id} value={String(m.id)}>
                                        {m.name}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    {selectedMethod && (
                        <div className="space-y-3">
                            <div className="flex justify-between text-sm">
                                <span>Amount due</span>
                                <span className="font-semibold">{formatPeso(cart.total)}</span>
                            </div>

                            {isCash ? (
                                <>
                                    <div className="space-y-1">
                                        <Label htmlFor="tendered">Amount tendered</Label>
                                        <Input
                                            id="tendered"
                                            type="number"
                                            inputMode="decimal"
                                            min={0}
                                            step="0.01"
                                            value={amount}
                                            onChange={(e) => setAmount(e.target.value)}
                                        />
                                    </div>
                                    <div className="flex justify-between text-sm">
                                        <span>Change</span>
                                        <span className="font-semibold">{formatPeso(change)}</span>
                                    </div>
                                </>
                            ) : (
                                <div className="space-y-1">
                                    <Label htmlFor="reference">Reference number</Label>
                                    <Input
                                        id="reference"
                                        value={reference}
                                        onChange={(e) => setReference(e.target.value)}
                                        placeholder={`${selectedMethod.name} reference no.`}
                                    />
                                </div>
                            )}
                        </div>
                    )}

                    <DialogFooter>
                        <Button type="button" variant="outline" onClick={() => setPaymentOpen(false)}>
                            Cancel
                        </Button>
                        <Button type="button" disabled={!paymentValid} onClick={confirmPayment}>
                            Confirm
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </AppLayout>
    );
}