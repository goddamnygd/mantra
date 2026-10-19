import { Link } from '@inertiajs/react';
import PagePlaceholder from '@/components/page-placeholder';
import { account, design } from '@/routes/settings';
import { Button } from '@/components/ui/button';
import { edit as editAppearance } from '@/routes/appearance';

export default function DesignPage() {
    return (
        <PagePlaceholder
            title="Design page"
            description="Manage the look and feel of your workspace."
            compact
        >
            <div>
                <Button variant="outline" asChild>
                    <Link href={editAppearance()}>Appearance settings</Link>
                </Button>
            </div>
        </PagePlaceholder>
    );
}

DesignPage.layout = {
    breadcrumbs: [
        { title: 'Settings', href: account() },
        { title: 'Design page', href: design() },
    ],
};
