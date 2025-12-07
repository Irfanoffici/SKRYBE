import LibraryClient from '../components/library/LibraryClient';
import DashboardLayout from '../dashboard/layout';

export const dynamic = 'force-dynamic';

export default function LibraryPage() {
    return (
        <DashboardLayout>
            <LibraryClient />
        </DashboardLayout>
    );
}
