
import Image from "next/image";
import Link from "next/link";
import { workshops } from "../data/workshops";

export default function CatalogPage() {
  return (
    <main className="page">
      <h1>Каталог мастер-классов</h1>
      <p>Выбирай занятие по интересам и пробуй что-то новое.</p>

      <section className="catalog-grid">
        {workshops.map((workshop) => (
          <article className="card" key={workshop.id}>
            {/* ЛР № 3: добавили локальное изображение через next/image. */}
            <div className="workshop-image">
              <Image
                src={workshop.image}
                alt={workshop.imageAlt}
                width={600}
                height={400}
                // ЛР № 4: описываем ширину фото для адаптивной сетки каталога.
                sizes="(max-width: 35.99rem) calc(100vw - 2rem), (max-width: 53.99rem) calc((100vw - 4rem) / 2), (max-width: 74.99rem) calc((100vw - 7rem) / 3), 23rem"
                className="workshop-image-content"
              />
            </div>

            <p className="workshop-category">{workshop.category}</p>
            <h2>{workshop.title}</h2>
            <p>{workshop.summary}</p>
            <p>Длительность: {workshop.duration}</p>
            <p>Стоимость: {workshop.price} ₽</p>

            <Link href={`/catalog/${workshop.id}`}>
              Подробнее
            </Link>
          </article>
        ))}
      </section>
    </main>
  );
}
