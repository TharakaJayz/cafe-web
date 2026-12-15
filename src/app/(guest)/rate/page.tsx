import type { Metadata } from "next";
import { ComingSoon } from "@/components/ui/coming-soon";

export const metadata: Metadata = { title: "Rate your meal" };

export default function RatePage() {
  return (
    <ComingSoon
      screen="G8"
      title="How was your meal?"
      items={[
        "Five large stars, no login",
        "4–5 stars: thank you and Share it on Google",
        "1–3 stars: private message to the owner, optional WhatsApp number",
        "One rating per phone per day",
      ]}
    />
  );
}
