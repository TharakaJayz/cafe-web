import type { Metadata } from "next";
import { ComingSoon } from "@/components/ui/coming-soon";

export const metadata: Metadata = { title: "Book a table" };

export default function BookPage() {
  return (
    <ComingSoon
      screen="G4"
      title="Book a table"
      items={[
        "Day chips for the next 7 days, plus other date",
        "Time chips for lunch, sunset and dinner; full times crossed out",
        "Number of guests with + and −; sunset table switch",
        "Name and WhatsApp number, with inline errors",
        "Summary card and Send on WhatsApp, then the request-sent screen (G5)",
      ]}
    />
  );
}
