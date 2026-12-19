import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  getFirestore,
  onSnapshot,
  orderBy,
  query,
  setDoc,
  updateDoc,
  type Firestore,
} from "firebase/firestore";
import { getFirebaseApp } from "@/lib/firebase/client";
import { restaurantId } from "@/lib/firebase/config";
import { todayIso } from "@/lib/dates";
import { samplePacks, sampleRestaurant } from "./sample";
import type {
  Booking,
  BookingStatus,
  Dish,
  EventItem,
  Feedback,
  NewBooking,
  NewFeedback,
  NewPreOrder,
  PreOrder,
  PreOrderStatus,
  Restaurant,
  RestaurantStatus,
  Settings,
  Special,
  StaffMember,
  StoreState,
} from "./types";

// Firebase mode. Only loaded (dynamic import) when the env values are set, so the
// demo build never ships the Firestore SDK. Layout, matching firestore.rules:
// restaurants/{id} (+ status, settings) with sub-collections dishes, events, bookings,
// orders, feedback, staff and the special/today document.

function db(): Firestore {
  const app = getFirebaseApp();
  if (!app) throw new Error("Firebase is not configured");
  return getFirestore(app);
}
const root = () => doc(db(), "restaurants", restaurantId);
const col = (name: string) => collection(db(), "restaurants", restaurantId, name);
const withId = <T,>(d: { id: string; data: () => unknown }) => ({ ...(d.data() as object), id: d.id }) as T;
/** Older documents may miss fields added later; fill them from the sample. */
const normaliseRestaurant = (data: Partial<Restaurant> | undefined): Restaurant => ({
  ...sampleRestaurant,
  ...data,
  id: restaurantId,
  status: { ...sampleRestaurant.status, ...data?.status },
});
const shortRef = (prefix: string) => `${prefix}-${String(Date.now()).slice(-5)}`;

// ---- Reads (server components) ----

export async function getRestaurant(): Promise<Restaurant> {
  const snap = await getDoc(root());
  return normaliseRestaurant(snap.data() as Partial<Restaurant> | undefined);
}

export async function getDishes(): Promise<Dish[]> {
  const snap = await getDocs(query(col("dishes"), orderBy("order")));
  return snap.docs.map((d) => withId<Dish>(d));
}

export async function getSpecial(): Promise<Special | null> {
  const special = (await getDoc(doc(col("special"), "today"))).data() as Special | undefined;
  return special && special.showUntil >= todayIso() ? special : null;
}

export async function getEvents(): Promise<EventItem[]> {
  const snap = await getDocs(query(col("events"), orderBy("date")));
  return snap.docs.map((d) => withId<EventItem>(d)).filter((e) => e.date >= todayIso());
}

export const listBookings = async () => (await getDocs(col("bookings"))).docs.map((d) => withId<Booking>(d));
export const listPreOrders = async () => (await getDocs(col("orders"))).docs.map((d) => withId<PreOrder>(d));
export const listFeedback = async () => (await getDocs(col("feedback"))).docs.map((d) => withId<Feedback>(d));

// ---- Guest writes (allowed for anyone by the rules, with validation) ----

export async function createBooking(input: NewBooking): Promise<Booking> {
  const data = { ...input, ref: shortRef("B"), status: "new" as const, createdAt: Date.now() };
  const ref = await addDoc(col("bookings"), data);
  return { ...data, id: ref.id };
}

export async function createPreOrder(input: NewPreOrder): Promise<PreOrder> {
  const data = { ...input, ref: shortRef("P"), status: "new" as const, createdAt: Date.now() };
  const ref = await addDoc(col("orders"), data);
  return { ...data, id: ref.id };
}

export async function createFeedback(input: NewFeedback): Promise<Feedback> {
  const data = { ...input, createdAt: Date.now(), handled: false };
  const ref = await addDoc(col("feedback"), data);
  return { ...data, id: ref.id };
}

// ---- Team writes ----

export const updateBookingStatus = (id: string, status: BookingStatus) =>
  updateDoc(doc(col("bookings"), id), { status });
export const setPreOrderStatus = (id: string, status: PreOrderStatus) => updateDoc(doc(col("orders"), id), { status });
export const markFeedbackHandled = (id: string, handled: boolean) =>
  updateDoc(doc(col("feedback"), id), { handled });
export const setSoldOut = (id: string, soldOut: boolean) => updateDoc(doc(col("dishes"), id), { soldOut });
export const saveDish = ({ id, ...dish }: Dish) => setDoc(doc(col("dishes"), id), dish);
export const deleteDish = (id: string) => deleteDoc(doc(col("dishes"), id));
export const saveSpecial = async (special: Special | null) => {
  if (special) await setDoc(doc(col("special"), "today"), special);
  else await deleteDoc(doc(col("special"), "today"));
};
export const saveEvent = ({ id, ...event }: EventItem) => setDoc(doc(col("events"), id), event);
export const deleteEvent = (id: string) => deleteDoc(doc(col("events"), id));
export const saveSettings = (settings: Partial<Settings>) => updateDoc(root(), settings);
export const setStatus = (status: Partial<RestaurantStatus>) =>
  updateDoc(
    root(),
    Object.fromEntries(Object.entries(status).map(([k, v]) => [`status.${k}`, v])),
  );
// TODO(firebase): real staff invites (create the Auth user and users/{uid}) need a Cloud Function.
export const saveStaffMember = ({ id, ...member }: StaffMember) => setDoc(doc(col("staff"), id), member);
export const removeStaffMember = (id: string) => deleteDoc(doc(col("staff"), id));

export async function uploadDishPhoto(file: Blob, dishId: string): Promise<string> {
  const { getStorage, ref, uploadBytes, getDownloadURL } = await import("firebase/storage");
  const app = getFirebaseApp();
  if (!app) throw new Error("Firebase is not configured");
  const target = ref(getStorage(app), `restaurants/${restaurantId}/dishes/${dishId}-${Date.now()}`);
  await uploadBytes(target, file, { contentType: file.type || "image/jpeg" });
  return getDownloadURL(target);
}

// ---- Live data for client components ----

/**
 * Listens to the public documents, plus the private lists once a team member is signed in.
 * Calls `emit` with a full snapshot whenever anything changes. Returns a stop function.
 */
export async function startLive(emit: (s: StoreState) => void): Promise<() => void> {
  const { getAuth, onAuthStateChanged } = await import("firebase/auth");
  const app = getFirebaseApp();
  if (!app) throw new Error("Firebase is not configured");

  const s: Partial<StoreState> = {
    packs: samplePacks, // TODO(firebase): move packs into Firestore when the owner needs to edit them.
    special: null,
    events: [],
    bookings: [],
    preorders: [],
    feedback: [],
    staff: [],
  };
  const push = () => s.restaurant && s.dishes && emit({ ...(s as StoreState) });
  const ignore = () => {};

  const stops = [
    onSnapshot(root(), (d) => ((s.restaurant = normaliseRestaurant(d.data() as Partial<Restaurant>)), push())),
    onSnapshot(query(col("dishes"), orderBy("order")), (q) => ((s.dishes = q.docs.map((d) => withId<Dish>(d))), push())),
    onSnapshot(doc(col("special"), "today"), (d) => {
      const special = d.data() as Special | undefined;
      s.special = special && special.showUntil >= todayIso() ? special : null;
      push();
    }),
    onSnapshot(query(col("events"), orderBy("date")), (q) => ((s.events = q.docs.map((d) => withId<EventItem>(d))), push())),
  ];

  let privateStops: (() => void)[] = [];
  const stopAuth = onAuthStateChanged(getAuth(app), (user) => {
    privateStops.forEach((stop) => stop());
    privateStops = [];
    if (!user) return;
    const list = <K extends "bookings" | "preorders" | "feedback" | "staff">(key: K, name: string) =>
      onSnapshot(
        col(name),
        (q) => ((s[key] = q.docs.map((d) => withId<StoreState[K][number]>(d)) as StoreState[K]), push()),
        ignore, // staff can't read the staff list; the rules deny it
      );
    privateStops = [list("bookings", "bookings"), list("preorders", "orders"), list("feedback", "feedback"), list("staff", "staff")];
  });

  return () => [...stops, ...privateStops, stopAuth].forEach((stop) => stop());
}
