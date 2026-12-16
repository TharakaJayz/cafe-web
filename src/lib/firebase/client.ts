import { getApp, getApps, initializeApp, type FirebaseApp } from "firebase/app";
import { firebaseConfig, isFirebaseConfigured } from "./config";

let app: FirebaseApp | null = null;

/** Returns the Firebase app, or null while the project isn't configured yet. */
export function getFirebaseApp(): FirebaseApp | null {
  if (!isFirebaseConfigured) return null;
  if (!app) app = getApps().length ? getApp() : initializeApp(firebaseConfig);
  return app;
}
