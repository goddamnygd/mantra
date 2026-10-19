import PagePlaceholder from '@/components/page-placeholder';
import { account, notifications } from '@/routes/settings';

export default function Notifications() {
    return (
        <PagePlaceholder
            title="Notifications"
            description="Manage how you receive updates and alerts."
            compact
        />
    );
}

Notifications.layout = {
    breadcrumbs: [
        { title: 'Settings', href: account() },
        { title: 'Notifications', href: notifications() },
    ],
};
