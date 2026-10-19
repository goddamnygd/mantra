import { Link } from '@inertiajs/react';
import PagePlaceholder from '@/components/page-placeholder';
import { account } from '@/routes/settings';
import { Button } from '@/components/ui/button';
import { edit as editProfile } from '@/routes/profile';
import { edit as editSecurity } from '@/routes/security';

export default function AccountInfo() {
    return (
        <PagePlaceholder
            title="Account info"
            description="Manage your personal and business account information."
            compact
        >
            <div className="flex flex-wrap gap-3">
                <Button variant="outline" asChild>
                    <Link href={editProfile()}>Edit profile</Link>
                </Button>
                <Button variant="outline" asChild>
                    <Link href={editSecurity()}>Security settings</Link>
                </Button>
            </div>
        </PagePlaceholder>
    );
}

AccountInfo.layout = {
    breadcrumbs: [
        { title: 'Settings', href: account() },
        { title: 'Account info', href: account() },
    ],
};
