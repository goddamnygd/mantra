import { Link } from '@inertiajs/react';
import {
    CircleHelp,
    ClipboardList,
    LayoutGrid,
    Package,
    ShoppingCart,
    Receipt,
    Settings,
} from 'lucide-react';
import AppLogo from '@/components/app-logo';
import { NavMain } from '@/components/nav-main';
import { NavUser } from '@/components/nav-user';
import { ThemeToggle } from '@/components/theme-toggle';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from '@/components/ui/sidebar';
import { dashboard } from '@/routes';
import { index as help } from '@/routes/help';
import { index as inventory } from '@/routes/inventory';
import { index as logs } from '@/routes/logs';
import { index as pos } from '@/routes/pos';
import { index as sales } from '@/routes/sales';
import { index as settings } from '@/routes/settings';
import { index as reports } from '@/routes/reports';
import type { NavItem } from '@/types';

const mainNavItems: NavItem[] = [
    {
        title: 'Dashboard',
        href: dashboard(),
        icon: LayoutGrid,
    },
    { title: 'POS', href: pos(), icon: ShoppingCart },
    { title: 'Inventory', href: inventory(), icon: Package },
    { title: 'Logs', href: logs(), icon: ClipboardList },
    { title: 'Sales', href: sales(), icon: Receipt },
    { title: 'Reports', href: reports() },
    { title: 'Settings', href: settings(), icon: Settings },
    { title: 'Help', href: help(), icon: CircleHelp },
];

export function AppSidebar() {
    return (
        <Sidebar collapsible="icon" variant="inset">
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild>
                            <Link href={dashboard()} prefetch>
                                <AppLogo />
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent>
                <NavMain items={mainNavItems} />
            </SidebarContent>

            <SidebarFooter>
                <ThemeToggle />
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}
