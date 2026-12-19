import { DishForm } from "@/components/owner/dish-form";

export default async function EditDishPage({ params }: { params: Promise<{ id: string }> }) {
  return <DishForm id={decodeURIComponent((await params).id)} />;
}
