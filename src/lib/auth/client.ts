"use client";

import { isFirebaseConfigured } from "@/lib/firebase/config";
import { getFirebaseApp } from "@/lib/firebase/client";
import type { Role } from "@/lib/data/types";
import { sessionCookie } from "./session";

const THIRTY_DAYS = 60 * 60 * 24 * 30;

function setSession(role: Role, stay: boolean) {
  document.cookie = `${sessionCookie}=${role}; path=/; samesite=lax${stay ? `; max-age=${THIRTY_DAYS}` : ""}`;
}

/**
 * Demo mode accepts any email and password and uses the chosen role.
 * Firebase mode signs in with email/password and reads the role from users/{uid}.
 */
export async function logIn({
  email,
  password,
  stay,
  demoRole,
}: {
  email: string;
  password: string;
  stay: boolean;
  demoRole: Role;
}): Promise<Role> {
  if (!isFirebaseConfigured) {
    setSession(demoRole, stay);
    return demoRole;
  }
  const app = getFirebaseApp()!;
  const { getAuth, setPersistence, browserLocalPersistence, browserSessionPersistence, signInWithEmailAndPassword } =
    await import("firebase/auth");
  const { getFirestore, doc, getDoc } = await import("firebase/firestore");
  const auth = getAuth(app);
  await setPersistence(auth, stay ? browserLocalPersistence : browserSessionPersistence);
  const { user } = await signInWithEmailAndPassword(auth, email, password);
  const role = (await getDoc(doc(getFirestore(app), "users", user.uid))).data()?.role as Role | undefined;
  if (role !== "owner" && role !== "staff") throw new Error("no-role");
  setSession(role, stay);
  return role;
}

export async function logOut() {
  document.cookie = `${sessionCookie}=; path=/; max-age=0`;
  if (isFirebaseConfigured) {
    const { getAuth, signOut } = await import("firebase/auth");
    await signOut(getAuth(getFirebaseApp()!));
  }
}

/** Demo mode only pretends; Firebase mode sends the real reset email. */
export async function sendPasswordReset(email: string) {
  if (!isFirebaseConfigured) return;
  const { getAuth, sendPasswordResetEmail } = await import("firebase/auth");
  await sendPasswordResetEmail(getAuth(getFirebaseApp()!), email);
}
