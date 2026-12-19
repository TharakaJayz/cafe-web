import { addDays, longDate, minutes, nowHhmm, todayIso, weekdayIso } from "./dates";
import type { Booking, Restaurant } from "./data/types";

export const MAX_ONLINE_GUESTS = 12;
/** Times from 17:00 count as "tonight" for the owner's Fully booked switch. */
export const EVENING_FROM = "17:00";

/** A holiday closure or a weekly day off. */
export function isClosedOn(r: Restaurant, date: string): boolean {
  if (r.closures.some((c) => date >= c.from && date <= c.to)) return true;
  return !!r.hours.find((h) => h.day === weekdayIso(date))?.closed;
}

export type SlotState = "free" | "full" | "past";

/**
 * Whether a time can be booked for a party of `guests`: full when the existing bookings
 * (not declined) plus this party would go over the owner's limit per time slot.
 */
export function slotState(
  r: Restaurant,
  bookings: Booking[],
  date: string,
  time: string,
  guests: number,
  now = new Date(),
): SlotState {
  if (date === todayIso(now) && minutes(time) <= minutes(nowHhmm(now)) + 30) return "past";
  const booked = bookings
    .filter((b) => b.date === date && b.time === time && b.status !== "declined")
    .reduce((sum, b) => sum + b.guests, 0);
  return booked + guests > r.maxGuestsPerSlot ? "full" : "free";
}

export function nextDays(count: number, now = new Date()): string[] {
  const today = todayIso(now);
  return Array.from({ length: count }, (_, i) => addDays(today, i));
}

export const phoneDigits = (v: string) => v.replace(/\D/g, "").length;

export type BookingErrors = Partial<Record<"time" | "name" | "phone", string>>;

export function validateBooking(
  v: { time: string; name: string; phone: string },
  messages: { time: string; name: string; phone: string },
): BookingErrors {
  const e: BookingErrors = {};
  if (!v.time) e.time = messages.time;
  if (v.name.trim().length < 2) e.name = messages.name;
  if (phoneDigits(v.phone) < 7) e.phone = messages.phone;
  return e;
}

/** "+94" + "77 123 4567" → "+94 77 123 4567"; a number typed with its own + code is kept. */
export function joinPhone(code: string, number: string): string {
  const n = number.trim();
  if (n.startsWith("+")) return n;
  return `${code} ${n.replace(/^0+/, "")}`.trim();
}

/** Plain-text WhatsApp message for the café (always in English so staff can read it). */
export function bookingMessage(b: Booking, restaurantName: string): string {
  return [
    `New table booking – ${restaurantName}`,
    `Ref: ${b.ref}`,
    `Name: ${b.name}`,
    `When: ${longDate(b.date)}, ${b.time}`,
    `People: ${b.guests} · Sunset table: ${b.sunset ? "yes" : "no"}`,
    b.note ? `Note: ${b.note}` : null,
    `WhatsApp: ${b.phone}`,
  ]
    .filter(Boolean)
    .join("\n");
}

/** Calendar file for the booking (Sri Lanka is UTC+5:30 all year). Two hours long. */
export function bookingIcs(b: Booking, r: Pick<Restaurant, "name" | "address">): string {
  const start = new Date(`${b.date}T${b.time}:00+05:30`);
  const end = new Date(start.getTime() + 2 * 3_600_000);
  const stamp = (d: Date) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const text = (s: string) => s.replace(/[\\,;]/g, (c) => `\\${c}`).replace(/\n/g, "\\n");
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Spice Rock Cafe//Booking//EN",
    "BEGIN:VEVENT",
    `UID:${b.ref}-${b.createdAt}@spicerock`,
    `DTSTAMP:${stamp(new Date())}`,
    `DTSTART:${stamp(start)}`,
    `DTEND:${stamp(end)}`,
    `SUMMARY:${text(`Table at ${r.name} (${b.guests})`)}`,
    `LOCATION:${text(r.address)}`,
    `DESCRIPTION:${text(`Booking ${b.ref}. We confirm on WhatsApp.`)}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
}

export function downloadFile(name: string, content: BlobPart, type: string) {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/**
 * Opens WhatsApp in a new tab after an async save. The tab is opened straight away (inside
 * the tap) so pop-up blockers allow it, then pointed at wa.me once the save has finished.
 */
export function openPendingTab() {
  const tab = typeof window !== "undefined" ? window.open("", "_blank") : null;
  return {
    go(url: string) {
      if (tab && !tab.closed) {
        tab.opener = null;
        tab.location.href = url;
      } else {
        window.open(url, "_blank", "noopener");
      }
    },
    cancel() {
      tab?.close();
    },
  };
}
