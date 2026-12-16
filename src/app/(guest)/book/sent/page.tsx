import type { Metadata } from "next";
import { BookingSent } from "@/components/book/booking-sent";
import { getRestaurant } from "@/lib/data/repository";

export const metadata: Metadata = { title: "Request sent", robots: { index: false } };

export default async function BookingSentPage({ searchParams }: { searchParams: Promise<{ ref?: string }> }) {
  const [r, { ref }] = await Promise.all([getRestaurant(), searchParams]);
  return <BookingSent restaurant={r} bookingRef={ref} />;
}
