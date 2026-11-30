import { Link } from '@inertiajs/react';
import {
    ChevronLeft,
    ChevronRight,
    CircleHelp,
    DollarSign,
    LayoutGrid,
    Settings,
    ShoppingCart,
} from 'lucide-react';
import type { ComponentType } from 'react';
import { BoxIcon, BarsIcon } from '@/components/sidebar-icons';
import { ThemeToggle } from '@/components/theme-toggle';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
    useSidebar,
} from '@/components/ui/sidebar';
import {
    Tooltip,
    TooltipContent,
    TooltipTrigger,
} from '@/components/ui/tooltip';
import { useCurrentUrl } from '@/hooks/use-current-url';
import { cn } from '@/lib/utils';
import { dashboard } from '@/routes';
import { index as help } from '@/routes/help';
import { index as inventory } from '@/routes/inventory';
import { index as logs } from '@/routes/logs';
import { index as pos } from '@/routes/pos';
import { index as sales } from '@/routes/sales';
import { index as settings } from '@/routes/settings';

const navItems: {
    title: string;
    href: ReturnType<typeof dashboard>;
    icon: ComponentType<{ className?: string }>;
}[] = [
    { title: 'Dashboard', href: dashboard(), icon: LayoutGrid },
    { title: 'POS', href: pos(), icon: ShoppingCart },
    { title: 'Inventory', href: inventory(), icon: BoxIcon },
    { title: 'Sales', href: sales(), icon: DollarSign },
    { title: 'Logs', href: logs(), icon: BarsIcon },
    { title: 'Settings', href: settings(), icon: Settings },
    { title: 'Help', href: help(), icon: CircleHelp },
];

export function AppSidebar() {
    const { state, isMobile, toggleSidebar, setOpenMobile } = useSidebar();
    const { isCurrentOrParentUrl } = useCurrentUrl();
    // The phone drawer always shows the full sidebar
    const collapsed = state === 'collapsed' && !isMobile;
    const Chevron = collapsed ? ChevronRight : ChevronLeft;

    return (
        <Sidebar collapsible="icon" className="border-0!">
            {/* Brand and collapse button */}
            <SidebarHeader
                className={cn(
                    'flex-row items-center px-4 pt-8 pb-0',
                    collapsed ? 'justify-center' : 'justify-between',
                )}
            >
                {!collapsed && (
                    <Link
                        href={dashboard()}
                        className="flex min-w-0 items-center gap-2.5"
                    >
                        <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-white text-[#0b1230] dark:bg-[#155dfc] dark:text-white">
                            <LayoutGrid className="size-7" strokeWidth={2.25} />
                        </span>
                        <span className="grid leading-tight">
                            <span className="text-xl font-bold text-[#0b1230] dark:text-white">
                                Stockflow
                            </span>
                            <span className="text-sm font-medium text-[#14498f] dark:text-[#4d8dff]">
                                Inventory
                            </span>
                        </span>
                    </Link>
                )}

                <button
                    type="button"
                    onClick={toggleSidebar}
                    aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
                    aria-expanded={!collapsed}
                    className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-white/45 text-[#0b1230] hover:bg-white/65 dark:bg-[#155dfc]/35 dark:text-white dark:hover:bg-[#155dfc]/55"
                >
                    <Chevron className="size-6" strokeWidth={2.75} />
                </button>
            </SidebarHeader>

            {/* Page links */}
            <SidebarContent className="gap-0 px-4 pt-7 group-data-[collapsible=icon]:overflow-auto">
                <p
                    className={cn(
                        'mb-4 h-5 px-2 text-sm text-[#14498f] dark:text-[#5b93e0]',
                        collapsed && 'invisible',
                    )}
                >
                    Pages
                </p>
                <nav aria-label="Pages">
                    <ul className="flex flex-col gap-6 [@media(max-height:860px)]:gap-2">
                        {navItems.map((item) => {
                            const active = isCurrentOrParentUrl(item.href);
                            const link = (
                                <Link
                                    href={item.href}
                                    prefetch
                                    onClick={() => setOpenMobile(false)}
                                    aria-current={active ? 'page' : undefined}
                                    aria-label={collapsed ? item.title : undefined}
                                    className={cn(
                                        'flex h-12 items-center rounded-xl text-xl text-[#0b1230] transition-colors dark:text-white',
                                        collapsed
                                            ? 'mx-auto w-12 justify-center'
                                            : 'gap-4 px-3',
                                        active
                                            ? 'bg-white font-medium dark:bg-[#155dfc]'
                                            : 'hover:bg-white/35 dark:hover:bg-white/10',
                                    )}
                                >
                                    <item.icon className="size-7 shrink-0" />
                                    {!collapsed && <span>{item.title}</span>}
                                </Link>
                            );

                            return (
                                <li key={item.title}>
                                    {collapsed ? (
                                        <Tooltip>
                                            <TooltipTrigger asChild>
                                                {link}
                                            </TooltipTrigger>
                                            <TooltipContent side="right">
                                                {item.title}
                                            </TooltipContent>
                                        </Tooltip>
                                    ) : (
                                        link
                                    )}
                                </li>
                            );
                        })}
                    </ul>
                </nav>
            </SidebarContent>

            {/* Light / dark switch */}
            <SidebarFooter className="px-4 pb-6">
                <ThemeToggle collapsed={collapsed} />
            </SidebarFooter>
        </Sidebar>
    );
}
