import { ComingSoon } from "@/components/ui/coming-soon";

export default function Page() {
  return (
    <ComingSoon
      screen="O9"
      title="Settings"
      backHref="/owner"
      items={[
        "Owner only: staff see a locked message",
        "Opening hours and holidays, booking limits",
        "Exchange rates, WhatsApp number, table QR codes",
        "Staff accounts, restaurant details",
      ]}
    />
  );
}
