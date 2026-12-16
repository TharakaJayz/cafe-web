"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { logIn } from "@/lib/auth/client";
import type { Role } from "@/lib/data/types";

// Interim demo login; the full O1 screen replaces this in feat/owner-login.
export function LoginForm() {
  const router = useRouter();
  const next = useSearchParams().get("next");
  const go = async (role: Role) => {
    await logIn({ email: "demo@spicerock.lk", password: "demo-pass", stay: true, demoRole: role });
    router.replace(next?.startsWith("/owner") ? next : "/owner");
    router.refresh();
  };
  return (
    <div className="grid gap-3">
      <h1 className="text-4xl">Log in</h1>
      <Button onClick={() => go("owner")}>Log in as Owner (demo)</Button>
      <Button variant="outline" onClick={() => go("staff")}>
        Log in as Staff (demo)
      </Button>
    </div>
  );
}
