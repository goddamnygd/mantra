import PagePlaceholder from '@/components/page-placeholder';
import { index } from '@/routes/reports';
export default function reports() {
    return (
        <PagePlaceholder
            title="Reports"
            description="Summary for the reports"
        />
    );
}
reports.layout = {
    breadcumbs: [{ title: 'Reports', href: index() }],
};
