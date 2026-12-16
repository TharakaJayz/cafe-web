import type { Metadata } from "next";
import { RateMeal } from "@/components/rate/rate-meal";
import { getRestaurant } from "@/lib/data/repository";

export const metadata: Metadata = { title: "Rate your meal", robots: { index: false } };

// Opens from the QR code on the bill. No login.
export default async function RatePage() {
  return <RateMeal restaurant={await getRestaurant()} />;
}
