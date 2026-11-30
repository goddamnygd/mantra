import { usePage } from '@inertiajs/react';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { UserAvatar } from '@/components/user-avatar';
import { UserMenuContent } from '@/components/user-menu-content';

// Account chip in the top bar; opens Settings and Log out
export function HeaderUser() {
    const { auth } = usePage().props;
    const user = auth.user;

    if (!user) {
        return null;
    }

    const name =
        user.name ||
        [user.first_name, user.last_name].filter(Boolean).join(' ');
    // The role is included when the page's route checks it
    const role = (user.role as { name?: string } | undefined)?.name;
    const words = name.trim().split(/\s+/);
    const initials = (
        (words[0]?.[0] ?? '?') +
        (words.length > 1 ? words[words.length - 1][0] : '')
    ).toUpperCase();

    return (
        <DropdownMenu>
            <DropdownMenuTrigger
                className="flex h-[3.75rem] min-w-0 items-center gap-3 rounded-2xl bg-[#f6f8fa] px-2 text-left outline-none focus-visible:ring-2 focus-visible:ring-[#155dfc] xl:min-w-[13.75rem] dark:bg-[#0b1628]"
                aria-label={`Account menu for ${name}`}
                data-test="header-user-button"
            >
                <UserAvatar initials={initials} image={user.avatar} tone="blue" />
                <span className="hidden min-w-0 leading-tight sm:grid">
                    <span className="max-w-44 truncate text-lg font-medium text-foreground">
                        {name}
                    </span>
                    {role && (
                        <span className="truncate text-base text-[#66758f] capitalize dark:text-[#8c9ab5]">
                            {role}
                        </span>
                    )}
                </span>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="min-w-56 rounded-lg">
                <UserMenuContent user={user} />
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
