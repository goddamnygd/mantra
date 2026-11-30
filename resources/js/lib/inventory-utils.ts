import type { StockStatus } from '@/types/inventory';

// Peso formatters: whole pesos, and with centavos
export const peso = new Intl.NumberFormat('en-PH', {
    style: 'currency',
    currency: 'PHP',
    maximumFractionDigits: 0,
});

export const pesoExact = new Intl.NumberFormat('en-PH', {
    style: 'currency',
    currency: 'PHP',
    minimumFractionDigits: 2,
});

// Badge label and colors for each status (the status itself is decided by the backend)
export const statusStyles: Record<
    StockStatus,
    { label: string; className: string }
> = {
    in_stock: {
        label: 'In Stock',
        className:
            'bg-blue-100 text-blue-700 dark:bg-[#0b4fff] dark:text-white',
    },
    low_stock: {
        label: 'Low Stock',
        className:
            'bg-yellow-100 text-yellow-800 dark:bg-yellow-400 dark:text-slate-900',
    },
    out_of_stock: {
        label: 'Out of Stock',
        className: 'bg-red-100 text-red-700 dark:bg-red-600 dark:text-white',
    },
};

// Sort order used when sorting by status
export const statusRank: Record<StockStatus, number> = {
    out_of_stock: 0,
    low_stock: 1,
    in_stock: 2,
};

// Find a category/supplier by the name the user typed (ignores case and spaces)
export function findByName<T extends { id: number; name: string }>(
    list: T[],
    name: string,
): T | undefined {
    const wanted = name.trim().toLowerCase();

    return list.find((o) => o.name.trim().toLowerCase() === wanted);
}

// First error message found for any of the given backend field names
export function firstError(
    errors: Record<string, string>,
    ...keys: string[]
): string | undefined {
    for (const key of keys) {
        if (errors[key]) {
            return errors[key];
        }
    }

    return undefined;
}
