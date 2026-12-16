import type { Metadata } from "next";
import { ComingSoon } from "@/components/ui/coming-soon";

export const metadata: Metadata = { title: "Owner login", robots: { index: false } };

export default function OwnerLoginPage() {
  return (
    <ComingSoon
      screen="O1"
      title="Log in"
      backHref="/owner"
      items={[
        "Email and password with Firebase Auth",
        "Stay signed in, on by default",
        "Forgot password",
        "Screen language: English, Sinhala or Tamil",
        "Owner and staff roles read from users/{uid}",
      ]}
    />
  );
}
