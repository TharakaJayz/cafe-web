import type { Metadata } from "next";
import { OwnerShell } from "@/components/owner/owner-shell";

export const metadata: Metadata = { title: "Dashboard", robots: { index: false } };

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  // TODO(auth): read the signed-in user's role from Firebase Auth + users/{uid}
  // and redirect to /owner/login when signed out. Hard-coded until Firebase exists.
  return <OwnerShell role="owner">{children}</OwnerShell>;
}
