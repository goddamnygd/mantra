import PagePlaceholder from '@/components/page-placeholder';
import { index } from '@/routes/inventory';

export default function Inventory() {
    return (
        <PagePlaceholder
            title="Inventory"
            description="Track stock levels, products, and suppliers."
        />
    );
}

Inventory.layout = {
    breadcrumbs: [{ title: 'Inventory', href: index() }],
};
