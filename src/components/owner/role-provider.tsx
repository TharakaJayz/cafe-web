"use client";

import { createContext, useContext } from "react";
import { useRouter } from "next/navigation";
import { logOut } from "@/lib/auth/client";
import { demoNames } from "@/lib/auth/session";
import type { Role } from "@/lib/data/types";

type RoleContext = { role: Role; name: string; isOwner: boolean; logout: () => Promise<void> };

const Context = createContext<RoleContext | null>(null);

export function RoleProvider({ role, children }: { role: Role; children: React.ReactNode }) {
  const router = useRouter();
  const value: RoleContext = {
    role,
    name: demoNames[role],
    isOwner: role === "owner",
    logout: async () => {
      await logOut();
      router.replace("/owner/login");
      router.refresh();
    },
  };
  return <Context.Provider value={value}>{children}</Context.Provider>;
}

export function useRole(): RoleContext {
  const ctx = useContext(Context);
  if (!ctx) throw new Error("useRole must be used inside RoleProvider");
  return ctx;
}
