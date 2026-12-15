import { collection, doc, getDoc, getDocs, getFirestore, orderBy, query } from "firebase/firestore/lite";
import { getFirebaseApp } from "@/lib/firebase/client";
import { restaurantId } from "@/lib/firebase/config";
import { sampleDishes, sampleEvents, sampleRestaurant, sampleSpecial } from "./sample";
import type { Dish, EventItem, Restaurant, Special } from "./types";

// Read-side data access for guest pages (server components).
// Firestore layout: restaurants/{id} with sub-collections dishes, events,
// and a "special/today" document. Falls back to sample data without Firebase.

function db() {
  const app = getFirebaseApp();
  return app ? getFirestore(app) : null;
}

export async function getRestaurant(): Promise<Restaurant> {
  const store = db();
  if (!store) return sampleRestaurant;
  const snap = await getDoc(doc(store, "restaurants", restaurantId));
  return snap.exists() ? ({ id: snap.id, ...snap.data() } as Restaurant) : sampleRestaurant;
}

export async function getDishes(): Promise<Dish[]> {
  const store = db();
  if (!store) return sampleDishes;
  const snap = await getDocs(query(collection(store, "restaurants", restaurantId, "dishes"), orderBy("order")));
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Dish);
}

export async function getSpecial(): Promise<Special | null> {
  const store = db();
  const special = store
    ? ((await getDoc(doc(store, "restaurants", restaurantId, "special", "today"))).data() as Special | undefined)
    : sampleSpecial();
  if (!special) return null;
  return special.showUntil >= todayIso() ? special : null;
}

export async function getEvents(): Promise<EventItem[]> {
  const store = db();
  const events = store
    ? (await getDocs(query(collection(store, "restaurants", restaurantId, "events"), orderBy("date")))).docs.map(
        (d) => ({ id: d.id, ...d.data() }) as EventItem,
      )
    : sampleEvents();
  return events.filter((e) => e.date >= todayIso());
}

/** Today's date in Sri Lanka time as yyyy-mm-dd. */
export function todayIso(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Colombo" }).format(new Date());
}
