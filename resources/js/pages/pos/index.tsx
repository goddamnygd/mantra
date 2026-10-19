import PagePlaceholder from '@/components/page-placeholder';
import { index } from '@/routes/pos';

export default function POS() {
    return (
        <PagePlaceholder
            title="POS"
            description="Create sales, manage the cart, and process payments."
        />
    );
}

POS.layout = {
    breadcrumbs: [{ title: 'POS', href: index() }],
};
