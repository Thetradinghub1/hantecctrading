import DashboardLayout from "@/shared/ui/DashboardLayout";
import RoleGuard from "@/shared/ui/RoleGuard";

export default function Layout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <RoleGuard role="user">
      <DashboardLayout>{children}</DashboardLayout>
    </RoleGuard>
  );
}
