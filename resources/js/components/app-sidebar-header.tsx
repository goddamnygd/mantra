import { router, usePage } from '@inertiajs/react';
import { Menu, Search } from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { HeaderUser } from '@/components/header-user';
import { NotificationBell } from '@/components/notification-bell';
import { useSidebar } from '@/components/ui/sidebar';
import { index as inventory } from '@/routes/inventory';

// Searches products and SKUs on the inventory page
function ProductSearch() {
    const { url } = usePage();
    const [term, setTerm] = useState(() =>
        url.startsWith('/inventory')
            ? (new URLSearchParams(url.split('?')[1]).get('search') ?? '')
            : '',
    );

    const submit = (event: FormEvent) => {
        event.preventDefault();
        router.get(inventory.url(), term.trim() ? { search: term.trim() } : {});
    };

    return (
        <form
            role="search"
            onSubmit={submit}
            className="order-last col-span-full flex h-14 w-full items-center gap-3 rounded-2xl bg-[#eaf1fa] px-6 focus-within:ring-2 focus-within:ring-[#155dfc] lg:order-none lg:col-span-1 dark:bg-[#0b1628]"
        >
            <Search className="size-7 shrink-0 text-[#4a5875] dark:text-[#3d4d6b]" />
            <input
                type="search"
                value={term}
                onChange={(e) => setTerm(e.target.value)}
                aria-label="Search products"
                placeholder="Search products, SKU..."
                className="w-full min-w-0 bg-transparent text-xl text-foreground outline-none placeholder:text-[#7a89a6] dark:placeholder:text-[#3d4d6b]"
            />
        </form>
    );
}

// Top bar: greeting, product search, notifications and account
export function AppSidebarHeader() {
    const { toggleSidebar } = useSidebar();

    return (
        <header className="grid shrink-0 grid-cols-[1fr_auto] items-center gap-x-4 gap-y-3 bg-white px-4 py-4 lg:grid-cols-[minmax(max-content,1fr)_minmax(0,25rem)_minmax(max-content,1fr)] lg:px-9 xl:min-h-[8.125rem] dark:bg-[#111f35]">
            <div className="flex min-w-0 items-center gap-3">
                <button
                    type="button"
                    onClick={toggleSidebar}
                    aria-label="Open menu"
                    className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-[#f6f8fa] md:hidden dark:bg-[#0b1628]"
                >
                    <Menu className="size-5" />
                </button>
                <div className="min-w-0">
                    <p className="truncate text-xl text-foreground xl:text-[1.875rem] xl:leading-9">
                        Welcome back!
                    </p>
                    <p className="hidden truncate text-sm font-medium text-[#5b6b89] sm:block lg:hidden xl:block xl:text-[1.0625rem] dark:text-[#8c9ab5]">
                        Here is the summary of your inventory
                    </p>
                </div>
            </div>

            <ProductSearch />

            <div className="flex items-center justify-end gap-4">
                <NotificationBell />
                <HeaderUser />
            </div>
        </header>
    );
}
