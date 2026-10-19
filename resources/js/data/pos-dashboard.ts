export const sampleProducts = [
    {
        name: 'Iced coffee',
        sku: 'BEV-001',
        category: 'Beverages',
        price: 95,
        cost: 38,
    },
    {
        name: 'Bottled water',
        sku: 'BEV-002',
        category: 'Beverages',
        price: 25,
        cost: 12,
    },
    {
        name: 'Chicken sandwich',
        sku: 'FOOD-001',
        category: 'Food',
        price: 120,
        cost: 62,
    },
    {
        name: 'Cheese bread',
        sku: 'FOOD-002',
        category: 'Food',
        price: 45,
        cost: 20,
    },
    {
        name: 'Potato chips',
        sku: 'SNK-001',
        category: 'Snacks',
        price: 55,
        cost: 30,
    },
    {
        name: 'Chocolate bar',
        sku: 'SNK-002',
        category: 'Snacks',
        price: 40,
        cost: 22,
    },
];

// Fixed, deterministic demo data; no customer or database records are used.
export const sampleDays = Array.from({ length: 60 }, (_, index) => {
    const date = new Date(Date.UTC(2026, 9, 16 - (59 - index)));
    const weekend = [0, 6].includes(date.getUTCDay());
    const products = sampleProducts.map((product, productIndex) => {
        const quantity = Math.round(
            14 +
                ((index * 7 + productIndex * 11) % 23) +
                (weekend ? 12 : 0) +
                index / 8,
        );
        return { ...product, quantity, revenue: quantity * product.price };
    });
    const units = products.reduce(
        (total, product) => total + product.quantity,
        0,
    );
    return {
        date: date.toISOString().slice(0, 10),
        label: date.toLocaleDateString('en-PH', {
            month: 'short',
            day: 'numeric',
            timeZone: 'UTC',
        }),
        revenue: products.reduce(
            (total, product) => total + product.revenue,
            0,
        ),
        cost: products.reduce(
            (total, product) => total + product.quantity * product.cost,
            0,
        ),
        transactions: Math.round(units / 2.4),
        products,
    };
});

export const stockAlerts = [
    { name: 'Bottled water', sku: 'BEV-002', stock: 0, reorder: 20 },
    { name: 'Iced coffee', sku: 'BEV-001', stock: 8, reorder: 25 },
    { name: 'Potato chips', sku: 'SNK-001', stock: 12, reorder: 30 },
];

export const recentReceipts = [
    {
        id: 'POS-1048',
        time: '4:42 PM',
        items: 3,
        amount: 240,
        payment: 'GCash',
    },
    { id: 'POS-1047', time: '4:36 PM', items: 2, amount: 140, payment: 'Cash' },
    { id: 'POS-1046', time: '4:31 PM', items: 4, amount: 285, payment: 'Card' },
    { id: 'POS-1045', time: '4:24 PM', items: 2, amount: 165, payment: 'Cash' },
];

export function dashboardSummary(days: 7 | 30) {
    const current = sampleDays.slice(-days);
    const previous = sampleDays.slice(-days * 2, -days);
    const revenue = current.reduce((total, day) => total + day.revenue, 0);
    const previousRevenue = previous.reduce(
        (total, day) => total + day.revenue,
        0,
    );
    const transactions = current.reduce(
        (total, day) => total + day.transactions,
        0,
    );
    const cost = current.reduce((total, day) => total + day.cost, 0);
    const products = sampleProducts
        .map((product) => ({
            ...product,
            quantity: current.reduce(
                (sum, day) =>
                    sum +
                    day.products.find((item) => item.sku === product.sku)!
                        .quantity,
                0,
            ),
            revenue: current.reduce(
                (sum, day) =>
                    sum +
                    day.products.find((item) => item.sku === product.sku)!
                        .revenue,
                0,
            ),
        }))
        .sort((a, b) => b.revenue - a.revenue);
    const cash = Math.round(transactions * 0.52);
    const gcash = Math.round(transactions * 0.31);
    return {
        current,
        previous,
        revenue,
        transactions,
        profit: revenue - cost,
        averageSale: revenue / transactions,
        growth: ((revenue - previousRevenue) / previousRevenue) * 100,
        products,
        categories: ['Beverages', 'Food', 'Snacks'].map((name) => ({
            name,
            revenue: products
                .filter((product) => product.category === name)
                .reduce((sum, product) => sum + product.revenue, 0),
        })),
        payments: [
            { name: 'Cash', count: cash, color: '#6366f1' },
            { name: 'GCash', count: gcash, color: '#14b8a6' },
            {
                name: 'Card',
                count: transactions - cash - gcash,
                color: '#f59e0b',
            },
        ],
    };
}
