import { Moon, Sun } from 'lucide-react';
import { useAppearance } from '@/hooks/use-appearance';
import { cn } from '@/lib/utils';

export function ThemeToggle({ collapsed = false }: { collapsed?: boolean }) {
    const { resolvedAppearance, updateAppearance } = useAppearance();
    const isDark = resolvedAppearance === 'dark';
    const label = isDark ? 'Switch to light mode' : 'Switch to dark mode';
    const Icon = isDark ? Sun : Moon;

    return (
        <button
            type="button"
            onClick={() => updateAppearance(isDark ? 'light' : 'dark')}
            aria-label={label}
            title={label}
            className={cn(
                'flex h-12 items-center rounded-xl text-xl text-[#0b1230] hover:bg-white/35 dark:text-white dark:hover:bg-white/10',
                collapsed ? 'mx-auto w-12 justify-center' : 'gap-4 px-3',
            )}
        >
            <Icon className="size-7 shrink-0" aria-hidden="true" />
            {!collapsed && <span>{isDark ? 'Light Mode' : 'Dark Mode'}</span>}
        </button>
    );
}
