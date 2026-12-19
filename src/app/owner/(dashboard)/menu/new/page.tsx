import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { DishForm } from "@/components/owner/dish-form";
import { parseRole, sessionCookie } from "@/lib/auth/session";

export default async function NewDishPage() {
  // Creating dishes is owner-only (firestore.rules); staff go back to the menu list.
  if (parseRole((await cookies()).get(sessionCookie)?.value) !== "owner") redirect("/owner/menu");
  return <DishForm />;
}
