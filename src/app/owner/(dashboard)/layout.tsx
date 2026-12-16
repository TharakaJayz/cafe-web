import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { OwnerShell } from "@/components/owner/owner-shell";
import { RoleProvider } from "@/components/owner/role-provider";
import { parseRole, sessionCookie } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Dashboard", robots: { index: false } };

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  // middleware.ts already redirects signed-out visitors; this is the second line of defence.
  const role = parseRole((await cookies()).get(sessionCookie)?.value);
  if (!role) redirect("/owner/login");
  return (
    <RoleProvider role={role}>
      <OwnerShell>{children}</OwnerShell>
    </RoleProvider>
  );
}
