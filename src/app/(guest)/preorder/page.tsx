import type { Metadata } from "next";
import { PreorderForm } from "@/components/preorder/preorder-form";
import { getDishes, getPacks, getRestaurant } from "@/lib/data/repository";

export const metadata: Metadata = {
  title: "Pre-order food",
  description: "Pre-order a hiker breakfast box or train day box in Ella. Pick up from 5:30 am, pay when you collect.",
};

export default async function PreorderPage() {
  const [restaurant, dishes, packs] = await Promise.all([getRestaurant(), getDishes(), getPacks()]);
  return <PreorderForm restaurant={restaurant} dishes={dishes} packs={packs} />;
}
