import { ComingSoon } from "@/components/ui/coming-soon";

export default function Page() {
  return (
    <ComingSoon
      screen="O7"
      title="Specials and events"
      backHref="/owner"
      items={["Post today's special with live preview", "Add and remove events"]}
    />
  );
}
