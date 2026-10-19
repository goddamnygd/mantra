import PagePlaceholder from '@/components/page-placeholder';
import { account, about } from '@/routes/settings';

export default function AboutUs() {
    return (
        <PagePlaceholder
            title="About us"
            description="Learn more about this application."
            compact
        />
    );
}

AboutUs.layout = {
    breadcrumbs: [
        { title: 'Settings', href: account() },
        { title: 'About us', href: about() },
    ],
};
