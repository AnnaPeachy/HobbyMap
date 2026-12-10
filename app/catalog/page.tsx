
import { redirect } from "next/navigation";

export default function CatalogPage() {
  // Каталог дублировал галерею; сохраняем старый URL и ведём на основной раздел.
  redirect("/gallery");
}
