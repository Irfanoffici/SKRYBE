import DashboardLayout from '../dashboard/layout';

export default function MagicLayout({ children }: { children: React.ReactNode }) {
    // Reuse the dashboard layout which includes the sidebar
    return <DashboardLayout>{children}</DashboardLayout>;
}
