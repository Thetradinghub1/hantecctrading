"use client";
import { ReactNode, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useMe } from "@/features/auth/hooks";
import { destinationForUser } from "@/features/auth/utils";
import type { UserRole } from "@/features/auth/types";
import LoadingIndicator from "@/shared/ui/LoadingIndicator";
export default function RoleGuard({
  role,
  children,
}: {
  role: UserRole;
  children: ReactNode;
}) {
  const router = useRouter();
  const { data: user, isPending, isError } = useMe();
  useEffect(() => {
    if (isError) router.replace("/login");
    else if (user?.status === "suspended") {
      router.replace(destinationForUser(user));
    } else if (user && user.role !== role) {
      router.replace(destinationForUser(user));
    }
  }, [isError, user, role, router]);
  if (
    isPending ||
    isError ||
    !user ||
    user.status === "suspended" ||
    user.role !== role
  )
    return (
      <main className="grid min-h-screen place-items-center bg-slate-50">
        <LoadingIndicator label="Checking your session…" />
      </main>
    );
  return children;
}
