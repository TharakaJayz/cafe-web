import type { Metadata } from "next";
import { OrderSent } from "@/components/preorder/order-sent";
import { getRestaurant } from "@/lib/data/repository";

export const metadata: Metadata = { title: "Order sent", robots: { index: false } };

export default async function OrderSentPage({ searchParams }: { searchParams: Promise<{ ref?: string }> }) {
  const [r, { ref }] = await Promise.all([getRestaurant(), searchParams]);
  return <OrderSent restaurant={r} orderRef={ref} />;
}
