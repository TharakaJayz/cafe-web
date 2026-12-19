import type { Metadata } from "next";
import { Suspense } from "react";
import { LoginForm } from "@/components/owner/login-form";

export const metadata: Metadata = { title: "Owner login", robots: { index: false } };

export default function OwnerLoginPage() {
  // useSearchParams (for ?next=) needs a Suspense boundary.
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  );
}
