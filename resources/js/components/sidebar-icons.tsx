// Solid icons used in the sidebar
type Props = { className?: string };

export function BoxIcon({ className }: Props) {
    return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
            <path d="M11 2.3a2 2 0 0 1 2 0l6.6 3.5L12 9.9 4.4 5.8ZM3 7.5l8 4.3v10.4l-7-3.8a2 2 0 0 1-1-1.7ZM21 7.5v9.2a2 2 0 0 1-1 1.7l-7 3.8V11.8Z" />
        </svg>
    );
}

export function BarsIcon({ className }: Props) {
    return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
            <rect x="3" y="11" width="5" height="10" rx="1" />
            <rect x="9.5" y="3" width="5" height="18" rx="1" />
            <rect x="16" y="14" width="5" height="7" rx="1" />
        </svg>
    );
}
