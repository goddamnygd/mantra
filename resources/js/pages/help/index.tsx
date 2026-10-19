import PagePlaceholder from '@/components/page-placeholder';
import { index } from '@/routes/help';

export default function Help() {
    return (
        <PagePlaceholder
            title="Help"
            description="Find guidance and support for your account."
        />
    );
}

Help.layout = {
    breadcrumbs: [{ title: 'Help', href: index() }],
};
