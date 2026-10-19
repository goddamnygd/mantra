import PagePlaceholder from '@/components/page-placeholder';
import { account, businessRole } from '@/routes/settings';

export default function BusinessRole() {
    return (
        <PagePlaceholder
            title="Business role"
            description="Manage roles and responsibilities for your business."
            compact
        />
    );
}

BusinessRole.layout = {
    breadcrumbs: [
        { title: 'Settings', href: account() },
        { title: 'Business role', href: businessRole() },
    ],
};
