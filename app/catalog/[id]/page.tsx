
import Link from "next/link";
import { notFound } from "next/navigation";
import Image from "next/image";
import { prisma } from "../../lib/prisma";

// params содержит id мастер-класса из адреса URL
// В актуальном App Router params необходимо получить через await
type WorkshopPageProps = {
  params: Promise<{ id: string }>;
};

export default async function WorkshopPage({
  params,
}: WorkshopPageProps) {
  const { id } = await params;
  // Детальная страница читает ту же базу, откуда API отдаёт галерею,
  // поэтому поддерживает все мастер-классы, а не только прежние три записи.
  const workshop = await prisma.workshop.findUnique({
    where: { id },
    select: {
      id: true,
      title: true,
      summary: true,
      category: true,
      duration: true,
      price: true,
      image: true,
      imageAlt: true,
      address: true,
    },
  });

  // Если мастер-класса с таким id нет, показываем страницу Not Found
  if (!workshop) {
    notFound();
  }

  return (
    <main>

      <div className="workshop-image">
        <Image
          src={workshop.image}
          alt={workshop.imageAlt}
          width={900}
          height={600}
          className="workshop-image-content"
        />
      </div>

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

      <Link href="/gallery">Вернуться в галерею</Link>
    </main>
  );
}
