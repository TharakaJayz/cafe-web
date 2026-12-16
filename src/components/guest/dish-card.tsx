import { DishArt } from "@/components/ui/illustrations";
import type { Dish } from "@/lib/data/types";

export function DishPhoto({ dish, className }: { dish: Dish; className?: string }) {
  return (
    <div className={className ?? "aspect-[4/3] overflow-hidden bg-tea-soft"}>
      {dish.photoUrl ? (
        // eslint-disable-next-line @next/next/no-img-element -- owner uploads; next/image added with Storage
        <img src={dish.photoUrl} alt="" className="size-full object-cover" />
      ) : (
        <DishArt palette={dish.palette} kind={dish.kind} />
      )}
    </div>
  );
}
