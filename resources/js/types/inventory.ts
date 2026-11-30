// Shapes below mirror what InventoriesController sends (InventoryResource + props).
// Do not rename these fields without checking the backend first.

export type StockStatus = 'in_stock' | 'low_stock' | 'out_of_stock';

// One row in the inventory table (InventoryResource)
export type InventoryItem = {
    id: number;
    sku: string;
    name: string;
    category: string | null;
    supplier: string | null;
    image_path: string | null;
    quantity: number;
    reorder_level: number;
    item_cost: string; // decimal string from the API, e.g. "15.00"
    date_added: string | null; // Y-m-d
    stock_status: StockStatus;
};

// Category / supplier choice for the dropdowns
export type Option = { id: number; name: string };

export type PageLink = { url: string | null; label: string; active: boolean };

// Props sent by InventoriesController@index
export type InventoryPageProps = {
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
        total_supplies: number; // total units in stock
        low_stock: number; // low + out of stock items
    };
    filters: { search?: string; category_id?: string; status?: string };
    categories: Option[];
    suppliers: Option[];
};
