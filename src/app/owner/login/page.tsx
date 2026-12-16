import type { Metadata } from "next";
import { LoginForm } from "@/components/owner/login-form";

export const metadata: Metadata = { title: "Owner login", robots: { index: false } };

export default function OwnerLoginPage() {
  return (
    <main className="mx-auto grid min-h-dvh max-w-md content-center px-4 py-12">
      <LoginForm />
    </main>
  );
}
