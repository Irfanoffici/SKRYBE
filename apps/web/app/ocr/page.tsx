import OCRClient from '../components/ocr/OCRClient';
import DashboardLayout from '../dashboard/layout';

export const dynamic = 'force-dynamic';

export default function OCRPage() {
    return (
        <DashboardLayout>
            <OCRClient />
        </DashboardLayout>
    );
}
