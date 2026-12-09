
"use client";

import Image from "next/image";
import { useCallback, useRef, useState } from "react";
import PhotoModal from "./PhotoModal";
import PhotoMap from "./PhotoMap";
import { useDemoAuth } from "../../providers/DemoAuthProvider";
import type { Workshop } from "../../data/workshops";

// ЛР № 3: галерея управляет выбором объекта и состоянием избранного.
type PlacesGalleryProps = {
  workshops: Workshop[];
};

export default function PlacesGallery({
  workshops,
}: PlacesGalleryProps) {
  const [selected, setSelected] = useState<Workshop | null>(null);
  const [favorites, setFavorites] = useState<string[]>([]);

  // ЛР № 3: используем учебное состояние пользователя.
  const { user } = useDemoAuth();

  // ЛР № 3: храним кнопку, с которой открыли модальное окно.
  const returnFocusRef = useRef<HTMLButtonElement | null>(null);

  // ЛР № 3: открываем модальное окно выбранного мастер-класса.
  const handleSelect = useCallback((workshop: Workshop) => {
    // При открытии с карты фокус не возвращаем на карточку.
    returnFocusRef.current = null;
    setSelected(workshop);
  }, []);

  // ЛР № 3: закрываем модальное окно.
  const handleClose = useCallback(() => {
    setSelected(null);
  }, []);

  // ЛР № 3: меняем состояние избранного для выбранного объекта.
  const toggleFavorite = useCallback((workshopId: string) => {
    setFavorites((previousFavorites) => {
      if (previousFavorites.includes(workshopId)) {
        return previousFavorites.filter((id) => id !== workshopId);
      }

      return [...previousFavorites, workshopId];
    });
  }, []);

  return (
    <>
      <section className="catalog-grid" aria-label="Мастер-классы">
        {workshops.map((workshop) => (
          <button
            key={workshop.id}
            type="button"
            className="card gallery-card"
            onClick={(event) => {
              // ЛР № 3: запоминаем кнопку для возврата фокуса.
              returnFocusRef.current = event.currentTarget;
              setSelected(workshop);
            }}
          >
            <div className="workshop-image">
              <Image
                src={workshop.image}
                alt={workshop.imageAlt}
                width={600}
                height={400}
                // ЛР № 4: галерея использует те же ширины адаптивных колонок.
                sizes="(max-width: 35.99rem) calc(100vw - 2rem), (max-width: 53.99rem) calc((100vw - 4rem) / 2), (max-width: 74.99rem) calc((100vw - 7rem) / 3), 23rem"
                className="workshop-image-content"
              />
            </div>

            <p className="workshop-category">{workshop.category}</p>
            <h2>{workshop.title}</h2>
            <p>{workshop.summary}</p>
            <p>Длительность: {workshop.duration}</p>
            <p>Стоимость: {workshop.price} ₽</p>

            {/* ЛР № 3: визуальный индикатор открытия подробностей. */}
            <span className="gallery-card-arrow" aria-hidden="true">
              →
            </span>
          </button>
        ))}
      </section>

      {/* ЛР № 3: карта располагается после сетки карточек. */}
      <PhotoMap
        workshops={workshops}
        onSelect={handleSelect}
      />

      {/* ЛР № 3: карточки и метки открывают одно и то же окно. */}
      {selected && (
        <PhotoModal
          workshop={selected}
          onClose={handleClose}
          returnFocusRef={returnFocusRef}
          isLoggedIn={Boolean(user)}
          isFavorite={favorites.includes(selected.id)}
          onToggleFavorite={() => toggleFavorite(selected.id)}
        />
      )}
    </>
  );
}
