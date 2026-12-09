
import Link from "next/link";
import { notFound } from "next/navigation";
import { getWorkshop } from "../../data/workshops";

// params содержит id мастер-класса из адреса URL
// В актуальном App Router params необходимо получить через await
type WorkshopPageProps = {
  params: Promise<{ id: string }>;
};

export default async function WorkshopPage({
  params,
}: WorkshopPageProps) {
  const { id } = await params;
  const workshop = getWorkshop(id);

  // Если мастер-класса с таким id нет, показываем страницу Not Found
  if (!workshop) {
    notFound();
  }

  return (
    <main>

      <h1>{workshop.title}</h1>

      <p>{workshop.summary}</p>

      <p>
        <strong>Категория:</strong> {workshop.category}
      </p>

      <p>
        <strong>Длительность:</strong> {workshop.duration}
      </p>

      <p>
        <strong>Стоимость:</strong> {workshop.price} ₽
      </p>

      <Link href="/catalog">Вернуться в каталог</Link>
    </main>
  );
}
