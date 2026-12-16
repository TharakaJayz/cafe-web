import { ComingSoon } from "@/components/ui/coming-soon";

export default function Page() {
  return (
    <ComingSoon
      screen="O5"
      title="Menu"
      backHref="/owner"
      items={[
        "Dishes by category with a sold-out switch on each row",
        "Add dish, drag to reorder",
        "Edit dish screen (O6): photo, name, price, description, labels, spice",
      ]}
    />
  );
}
