import { ComingSoon } from "@/components/ui/coming-soon";

export default function Page() {
  return (
    <ComingSoon
      screen="O4"
      title="Pre-orders"
      backHref="/owner"
      items={[
        "Columns: new, preparing, ready, collected (tabs on phones)",
        "One big button moves an order to the next step",
        "Guest gets a WhatsApp message when it's ready",
      ]}
    />
  );
}
