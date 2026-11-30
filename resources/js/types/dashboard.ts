// Shapes below mirror what dashboardController@index sends.
// Do not rename these fields without checking the backend first.

export type DashboardFilters = {
    from: string; // Y-m-d
    to: string; // Y-m-d
    days: number;
    preset: '7' | '30' | 'custom';
    maxDate: string; // Y-m-d (today on the server)
};

export type PaymentSlice = { name: string; count: number; color: string };

export type CategorySales = { name: string; revenue: number };

export type BestSeller = {
    sku: string;
    name: string;
    quantity: number;
    revenue: number;
};

export type SalesSummary = {
    revenue: number;
    transactions: number;
    averageSale: number;
    profit: number;
    payments: PaymentSlice[];
    categories: CategorySales[]; // top 3 by sales
    products: BestSeller[]; // top 5 by sales
};

export type Receipt = {
    id: string;
    time: string;
    payment: string;
    items: number;
    amount: number;
};

export type StockAlert = {
    sku: string;
    name: string;
    stock: number;
    reorder: number;
};

export type DashboardPageProps = {
    filters: DashboardFilters;
    summary: SalesSummary;
    recentReceipts: Receipt[];
    stockAlerts: StockAlert[]; // lowest 4 at or below reorder level
    inventory: {
        totalValue: number; // at cost
        totalUnits: number;
        outOfStock: number;
        lowStock: number; // does not include out of stock
    };
    purchaseOrders: { count: number; amount: number };
};
