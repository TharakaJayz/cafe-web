import type { Metadata } from "next";
import { ComingSoon } from "@/components/ui/coming-soon";

export const metadata: Metadata = { title: "Pre-order" };

export default function PreorderPage() {
  return (
    <ComingSoon
      screen="G6"
      title="Pre-order food"
      items={[
        "Hiker breakfast, hiker lunch and train day boxes, plus items from the menu",
        "Pick-up day and time from 5:30 am",
        "Pick up or delivery to a guesthouse",
        "Total in LKR and the guest's currency, pay when you collect",
        "Send on WhatsApp, then the order-sent screen (G7)",
      ]}
    />
  );
}
