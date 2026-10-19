import PagePlaceholder from '@/components/page-placeholder';
import { index } from '@/routes/sales';

export default function Sales() {
    return (
        <PagePlaceholder
            title="Sales"
            description="Review sales and transaction activity."
        />
    );
}

Sales.layout = {
    breadcrumbs: [{ title: 'Sales', href: index() }],
};
