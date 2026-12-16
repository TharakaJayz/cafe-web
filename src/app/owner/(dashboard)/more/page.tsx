import { ComingSoon } from "@/components/ui/coming-soon";

export default function Page() {
  return (
    <ComingSoon
      screen="More"
      title="More"
      backHref="/owner"
      items={["Phone menu for specials, feedback, settings, website and log out"]}
    />
  );
}
