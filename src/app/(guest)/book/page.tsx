import type { Metadata } from "next";
import { BookForm } from "@/components/book/book-form";
import { getRestaurant } from "@/lib/data/repository";

export const metadata: Metadata = {
  title: "Book a table",
  description: "Book a table or a sunset table at Spice Rock Café in Ella. We confirm on WhatsApp.",
};

export default async function BookPage() {
  return <BookForm restaurant={await getRestaurant()} />;
}
