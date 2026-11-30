import { cn } from '@/lib/utils';

// Round gradient avatar with initials (or a photo when there is one)
export function UserAvatar({
    initials,
    image,
    tone,
}: {
    initials: string;
    image?: string | null;
    tone: 'blue' | 'yellow';
}) {
    return (
        <span
            className={cn(
                'flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-full bg-linear-to-b text-base font-bold text-[#0b1230]',
                tone === 'blue'
                    ? 'from-[#155dfc] to-[#c3d6fd]'
                    : 'from-[#fbee15] to-[#ffc650]',
            )}
            aria-hidden="true"
        >
            {image ? (
                <img src={image} alt="" className="size-full object-cover" />
            ) : (
                initials
            )}
        </span>
    );
}
