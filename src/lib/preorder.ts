import { longDate } from "./dates";
import { phoneDigits } from "./booking";
import { formatLkr } from "./format";
import type { PreOrder } from "./data/types";

export const PICKUP_TIMES = ["05:30", "06:00", "06:30", "07:00", "08:00", "09:00", "12:00"];
export const PREORDER_DAYS = 4; // today + 3

export type PreOrderErrors = Partial<Record<"items" | "guesthouse" | "name" | "phone", string>>;

export function validatePreOrder(
  v: { itemCount: number; how: PreOrder["how"]; guesthouse: string; name: string; phone: string },
  m: Record<keyof PreOrderErrors, string>,
): PreOrderErrors {
  const e: PreOrderErrors = {};
  if (v.itemCount < 1) e.items = m.items;
  if (v.how === "deliver" && v.guesthouse.trim().length < 2) e.guesthouse = m.guesthouse;
  if (v.name.trim().length < 2) e.name = m.name;
  if (phoneDigits(v.phone) < 7) e.phone = m.phone;
  return e;
}

/** Plain-text WhatsApp message for the kitchen (always English). */
export function preOrderMessage(o: PreOrder, restaurantName: string): string {
  return [
    `New pre-order – ${restaurantName}`,
    `Order: ${o.ref}`,
    `Name: ${o.name}`,
    `When: ${longDate(o.date)}, ${o.time}`,
    `How: ${o.how === "pickup" ? "Pick up at the café" : `Deliver to ${o.guesthouse}`}`,
    "Food:",
    ...o.items.map((i) => `${i.qty} × ${i.name}`),
    `Total: ${formatLkr(o.totalLkr)} (pay when collected)`,
    o.note ? `Note: ${o.note}` : null,
    `WhatsApp: ${o.phone}`,
  ]
    .filter(Boolean)
    .join("\n");
}

export const changeOrderMessage = (o: Pick<PreOrder, "ref" | "name">) =>
  `Hi, this is ${o.name}. I'd like to change my pre-order ${o.ref}.`;
