"use client";

import { useSyncExternalStore } from "react";
import { isFirebaseConfigured } from "@/lib/firebase/config";
import { getDemoState, subscribeDemo } from "./demo-store";
import type { StoreState } from "./types";

// One live snapshot of all data for client components.
// Demo mode: the browser demo store. Firebase mode: Firestore listeners (loaded on demand).
// Returns null on the server and during hydration, so components first render the
// server's props and then switch to live data without a hydration mismatch.

let firebaseState: StoreState | null = null;
const firebaseListeners = new Set<() => void>();
let firebaseStarted = false;

function subscribeFirebase(listener: () => void) {
  firebaseListeners.add(listener);
  if (!firebaseStarted) {
    firebaseStarted = true;
    import("./firestore-backend")
      .then((m) =>
        m.startLive((s) => {
          firebaseState = s;
          firebaseListeners.forEach((l) => l());
        }),
      )
      .catch((err) => console.error("Live data failed to start", err));
  }
  return () => firebaseListeners.delete(listener);
}

const subscribe = isFirebaseConfigured ? subscribeFirebase : subscribeDemo;
const getSnapshot = isFirebaseConfigured ? () => firebaseState : getDemoState;
const getServerSnapshot = () => null;

/** Live data, or null before it's available (server render, hydration, Firestore loading). */
export function useDemoStore(): StoreState | null {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
