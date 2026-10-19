import PagePlaceholder from '@/components/page-placeholder';
import { index } from '@/routes/logs';

export default function Logs() {
    return (
        <PagePlaceholder
            title="Logs"
            description="Review account activity and business events."
        />
    );
}

Logs.layout = {
    breadcrumbs: [{ title: 'Logs', href: index() }],
};
