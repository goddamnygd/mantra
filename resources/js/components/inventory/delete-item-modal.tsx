import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';

// Confirmation dialog shown before deleting
export function DeleteItemModal({
    label,
    onConfirm,
    onClose,
}: {
    label: string | null;
    onConfirm: () => void;
    onClose: () => void;
}) {
    return (
        <Dialog
            open={label !== null}
            onOpenChange={(open) => {
                if (!open) {
                    onClose();
                }
            }}
        >
            <DialogContent className="sm:max-w-md">
                {/* Title and warning */}
                <DialogHeader>
                    <DialogTitle>Delete {label}?</DialogTitle>
                    <DialogDescription>
                        This removes it from your inventory. This action cannot
                        be undone.
                    </DialogDescription>
                </DialogHeader>
                {/* Cancel and Delete buttons */}
                <DialogFooter>
                    <Button type="button" variant="outline" onClick={onClose}>
                        Cancel
                    </Button>
                    <Button
                        type="button"
                        variant="destructive"
                        onClick={onConfirm}
                    >
                        Delete
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
