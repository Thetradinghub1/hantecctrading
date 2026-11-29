import AdminLayout from "@/shared/ui/AdminLayout";
import RoleGuard from "@/shared/ui/RoleGuard";

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <RoleGuard role="admin">
      <AdminLayout>{children}</AdminLayout>
    </RoleGuard>
  );
}
