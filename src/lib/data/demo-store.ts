import { sampleState } from "./sample";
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
  RestaurantStatus,
  Settings,
  Special,
  StaffMember,
  StoreState,
} from "./types";

// Demo mode (no Firebase): all data lives in this browser, seeded from sample.ts and
// saved in localStorage under one versioned key. Guest pages and the dashboard read and
// write the same store, so a booking sent on the website shows up in the owner's list,
// and changes in one tab appear in the others. Falls back to memory if storage fails.

export const DEMO_KEY = "spice-rock-demo-v1";
const VERSION = 1;

type Listener = () => void;
let state: StoreState | null = null;
const listeners = new Set<Listener>();
let watching = false;

function load(): StoreState {
  try {
    const raw = localStorage.getItem(DEMO_KEY);
    if (raw) {
      const saved = JSON.parse(raw) as { v: number; state: StoreState };
      if (saved?.v === VERSION && saved.state?.restaurant) return withDefaults(saved.state);
    }
  } catch {
    // Private mode or corrupt data: start from the sample data.
  }
  // Save the seed straight away so every tab shares the same starting data.
  const seed = sampleState();
  persist(seed);
  return seed;
}

/** Fill fields added after the data was first saved, so old browsers keep working. */
function withDefaults(s: StoreState): StoreState {
  const seed = sampleState();
  return { ...seed, ...s, restaurant: { ...seed.restaurant, ...s.restaurant } };
}

function persist(next: StoreState) {
  try {
    localStorage.setItem(DEMO_KEY, JSON.stringify({ v: VERSION, state: next }));
  } catch {
    // Storage full or blocked: keep working in memory.
  }
}

function watchOtherTabs() {
  if (watching || typeof window === "undefined") return;
  watching = true;
  window.addEventListener("storage", (e) => {
    if (e.key !== DEMO_KEY) return;
    state = load();
    listeners.forEach((l) => l());
  });
}

export function getDemoState(): StoreState {
  if (!state) {
    state = typeof window === "undefined" ? sampleState() : load();
    watchOtherTabs();
  }
  return state;
}

export function subscribeDemo(listener: Listener): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function update(fn: (s: StoreState) => StoreState): StoreState {
  const next = fn(getDemoState());
  state = next;
  persist(next);
  listeners.forEach((l) => l());
  return next;
}

export function resetDemo() {
  try {
    localStorage.removeItem(DEMO_KEY);
  } catch {}
  update(() => sampleState());
}

const nextRef = (prefix: string, refs: string[], start: number) =>
  `${prefix}-${Math.max(start - 1, ...refs.map((r) => Number(r.split("-")[1]) || 0)) + 1}`;

// ---- Guest actions ----

export function createBooking(input: NewBooking): Booking {
  const s = getDemoState();
  const ref = nextRef("B", s.bookings.map((x) => x.ref), 110);
  const booking: Booking = { ...input, id: ref, ref, status: "new", createdAt: Date.now() };
  update((s) => ({ ...s, bookings: [...s.bookings, booking] }));
  return booking;
}

export function createPreOrder(input: NewPreOrder): PreOrder {
  const s = getDemoState();
  const ref = nextRef("P", s.preorders.map((x) => x.ref), 232);
  const order: PreOrder = { ...input, id: ref, ref, status: "new", createdAt: Date.now() };
  update((s) => ({ ...s, preorders: [order, ...s.preorders] }));
  return order;
}

export function createFeedback(input: NewFeedback): Feedback {
  const item: Feedback = { ...input, id: `f${Date.now()}`, createdAt: Date.now(), handled: false };
  update((s) => ({ ...s, feedback: [item, ...s.feedback] }));
  return item;
}

// ---- Dashboard actions ----

export function updateBookingStatus(id: string, status: BookingStatus) {
  update((s) => ({ ...s, bookings: s.bookings.map((x) => (x.id === id ? { ...x, status } : x)) }));
}

export function setPreOrderStatus(id: string, status: PreOrderStatus) {
  update((s) => ({ ...s, preorders: s.preorders.map((x) => (x.id === id ? { ...x, status } : x)) }));
}

export function markFeedbackHandled(id: string, handled: boolean) {
  update((s) => ({ ...s, feedback: s.feedback.map((x) => (x.id === id ? { ...x, handled } : x)) }));
}

export function setSoldOut(id: string, soldOut: boolean) {
  update((s) => ({ ...s, dishes: s.dishes.map((x) => (x.id === id ? { ...x, soldOut } : x)) }));
}

export function saveDish(dish: Dish) {
  update((s) => {
    const exists = s.dishes.some((x) => x.id === dish.id);
    const dishes = exists ? s.dishes.map((x) => (x.id === dish.id ? dish : x)) : [...s.dishes, dish];
    return { ...s, dishes: dishes.sort((a, b) => a.order - b.order) };
  });
}

export function deleteDish(id: string) {
  update((s) => ({ ...s, dishes: s.dishes.filter((x) => x.id !== id) }));
}

export function saveSpecial(special: Special | null) {
  update((s) => ({ ...s, special }));
}

export function saveEvent(event: EventItem) {
  update((s) => ({
    ...s,
    events: [...s.events.filter((x) => x.id !== event.id), event].sort((a, b) => a.date.localeCompare(b.date)),
  }));
}

export function deleteEvent(id: string) {
  update((s) => ({ ...s, events: s.events.filter((x) => x.id !== id) }));
}

export function saveSettings(settings: Partial<Settings>) {
  update((s) => ({ ...s, restaurant: { ...s.restaurant, ...settings } }));
}

export function setStatus(status: Partial<RestaurantStatus>) {
  update((s) => ({ ...s, restaurant: { ...s.restaurant, status: { ...s.restaurant.status, ...status } } }));
}

export function saveStaffMember(member: StaffMember, index?: number) {
  update((s) => {
    const rest = s.staff.filter((x) => x.id !== member.id);
    const at = index ?? rest.length;
    return { ...s, staff: [...rest.slice(0, at), member, ...rest.slice(at)] };
  });
}

export function removeStaffMember(id: string) {
  update((s) => ({ ...s, staff: s.staff.filter((x) => x.id !== id) }));
}
