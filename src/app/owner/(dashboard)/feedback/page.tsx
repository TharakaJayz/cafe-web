import { ComingSoon } from "@/components/ui/coming-soon";

export default function Page() {
  return (
    <ComingSoon
      screen="O8"
      title="Feedback"
      backHref="/owner"
      items={["Private 1–3 star messages", "Reply on WhatsApp, mark as handled", "Weekly summary"]}
    />
  );
}
