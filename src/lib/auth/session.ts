import { isFirebaseConfigured } from "@/lib/firebase/config";
import type { Role } from "@/lib/data/types";

// The dashboard guard (middleware.ts) and the server layout read the role from a cookie.
// Demo mode: "demo-session=owner|staff", set by the demo login.
// Firebase mode: set after Firebase Auth sign-in from users/{uid}.role. It only decides
// which screens to show; real protection is in firestore.rules.
export const sessionCookie = isFirebaseConfigured ? "fb-session" : "demo-session";

export function parseRole(value: string | undefined): Role | null {
  return value === "owner" || value === "staff" ? value : null;
}

/** Display names for the demo accounts. */
export const demoNames: Record<Role, string> = { owner: "Nimal", staff: "Kasun" };
