import { ComingSoon } from "@/components/ui/coming-soon";

export default function Page() {
  return (
    <ComingSoon
      screen="O3"
      title="Bookings"
      backHref="/owner"
      items={[
        "Tabs: today, upcoming, past",
        "Card per booking: name, time, guests, sunset table, note",
        "WhatsApp the guest, Confirm, Decline with Undo",
      ]}
    />
  );
}
