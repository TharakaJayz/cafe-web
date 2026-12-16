import { isFirebaseConfigured } from "@/lib/firebase/config";
import { todayIso } from "@/lib/dates";
import * as demo from "./demo-store";
import { sampleDishes, samplePacks, sampleRestaurant, sampleSpecial, sampleEvents } from "./sample";
import type {
  Booking,
  BookingStatus,
  Dish,
  EventItem,
  Feedback,
  NewBooking,
  NewFeedback,
  NewPreOrder,
  Pack,
  PreOrder,
  PreOrderStatus,
  Restaurant,
  RestaurantStatus,
  Settings,
  Special,
  StaffMember,
} from "./types";

// The one place pages read and write data.
// - Firebase mode (env values set): Firestore, loaded on demand from ./firestore-backend.
// - Demo mode (no env): server components read the sample data; client components read and
//   write the browser demo store (./demo-store), so the guest site and dashboard stay in sync.

export { todayIso };

const firestore = () => import("./firestore-backend");

// ---- Reads for server components ----

export async function getRestaurant(): Promise<Restaurant> {
  return isFirebaseConfigured ? (await firestore()).getRestaurant() : sampleRestaurant;
}

export async function getDishes(): Promise<Dish[]> {
  return isFirebaseConfigured ? (await firestore()).getDishes() : sampleDishes;
}

export async function getPacks(): Promise<Pack[]> {
  return samplePacks;
}

export async function getSpecial(): Promise<Special | null> {
  if (isFirebaseConfigured) return (await firestore()).getSpecial();
  const special = sampleSpecial();
  return special.showUntil >= todayIso() ? special : null;
}

export async function getEvents(): Promise<EventItem[]> {
  if (isFirebaseConfigured) return (await firestore()).getEvents();
  return sampleEvents().filter((e) => e.date >= todayIso());
}

// ---- Reads for the dashboard (client components use useDemoStore for live lists) ----

export async function listBookings(): Promise<Booking[]> {
  return isFirebaseConfigured ? (await firestore()).listBookings() : demo.getDemoState().bookings;
}
export async function listPreOrders(): Promise<PreOrder[]> {
  return isFirebaseConfigured ? (await firestore()).listPreOrders() : demo.getDemoState().preorders;
}
export async function listFeedback(): Promise<Feedback[]> {
  return isFirebaseConfigured ? (await firestore()).listFeedback() : demo.getDemoState().feedback;
}

// ---- Writes ----

/** Runs the demo version or, in Firebase mode, the Firestore version of the same action. */
async function run<K extends keyof typeof demo & keyof Awaited<ReturnType<typeof firestore>>>(
  name: K,
  ...args: Parameters<(typeof demo)[K]>
): Promise<Awaited<ReturnType<(typeof demo)[K]>>> {
  if (!isFirebaseConfigured) return (demo[name] as (...a: unknown[]) => never)(...args);
  const backend = await firestore();
  return (backend[name] as (...a: unknown[]) => never)(...args);
}

export const createBooking = (input: NewBooking) => run("createBooking", input);
export const createPreOrder = (input: NewPreOrder) => run("createPreOrder", input);
export const createFeedback = (input: NewFeedback) => run("createFeedback", input);
export const updateBookingStatus = (id: string, status: BookingStatus) => run("updateBookingStatus", id, status);
export const setPreOrderStatus = (id: string, status: PreOrderStatus) => run("setPreOrderStatus", id, status);
export const markFeedbackHandled = (id: string, handled = true) => run("markFeedbackHandled", id, handled);
export const setSoldOut = (id: string, soldOut: boolean) => run("setSoldOut", id, soldOut);
export const saveDish = (dish: Dish) => run("saveDish", dish);
export const deleteDish = (id: string) => run("deleteDish", id);
export const saveSpecial = (special: Special | null) => run("saveSpecial", special);
export const saveEvent = (event: EventItem) => run("saveEvent", event);
export const deleteEvent = (id: string) => run("deleteEvent", id);
export const saveSettings = (settings: Partial<Settings>) => run("saveSettings", settings);
export const setStatus = (status: Partial<RestaurantStatus>) => run("setStatus", status);
export const saveStaffMember = (member: StaffMember) => run("saveStaffMember", member);
export const removeStaffMember = (id: string) => run("removeStaffMember", id);

/** Moves a pre-order one step along New → Preparing → Ready → Collected. Returns the old status for Undo. */
export async function advancePreOrder(order: PreOrder): Promise<PreOrderStatus> {
  const steps: PreOrderStatus[] = ["new", "preparing", "ready", "collected"];
  const next = steps[Math.min(steps.indexOf(order.status) + 1, steps.length - 1)];
  await setPreOrderStatus(order.id, next);
  return order.status;
}

/** Demo mode keeps the photo as a data URL; Firebase mode uploads it to Storage. */
export async function uploadDishPhoto(file: File, dishId: string): Promise<string> {
  if (isFirebaseConfigured) return (await firestore()).uploadDishPhoto(file, dishId);
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

export const resetDemoData = () => demo.resetDemo();
