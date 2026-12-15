import { ComingSoon } from "@/components/ui/coming-soon";

export default function Page() {
  return (
    <ComingSoon
      screen="O2"
      title="Today"
      backHref="/owner"
      items={[
        "Switches: open now, fully booked tonight, taking pre-orders",
        "Counts of new bookings, pre-orders and feedback",
        "Quick buttons: post today's special, mark something sold out",
        "Today's timeline of bookings and pick-ups",
      ]}
    />
  );
}
