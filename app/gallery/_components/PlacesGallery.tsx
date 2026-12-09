"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import PhotoModal from "./PhotoModal";
import PhotoMap from "./PhotoMap";
import { useAuth } from "../../providers/AuthProvider";
import type { WorkshopDTO } from "../../types/workshop-dto";

type LoadState = "loading" | "success" | "error";

export default function PlacesGallery() {
  const [workshops, setWorkshops] = useState<WorkshopDTO[]>([]);
  const [loadState, setLoadState] = useState<LoadState>("loading");
  const [loadError, setLoadError] = useState("");
  const [retryKey, setRetryKey] = useState(0);
  const [selected, setSelected] = useState<WorkshopDTO | null>(null);
  const [favoriteRequestId, setFavoriteRequestId] = useState<string | null>(null);
  const favoriteRequestLock = useRef(false);
  const [favoriteError, setFavoriteError] = useState<string | null>(null);

  const { user, status } = useAuth();
  const returnFocusRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    async function loadWorkshops() {
      try {
        const response = await fetch("/api/workshops", {
          method: "GET",
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error("Не удалось загрузить мастер-классы. Попробуйте ещё раз.");
        }

        const data: { workshops: WorkshopDTO[] } = await response.json();
        setWorkshops(data.workshops);
        setLoadError("");
        setLoadState("success");
      } catch (error) {
        // Отмена при размонтировании или повторном запросе не является ошибкой для пользователя.
        if (error instanceof DOMException && error.name === "AbortError") {
          return;
        }

        setLoadError(
          error instanceof Error
            ? error.message
            : "Не удалось загрузить мастер-классы. Попробуйте ещё раз.",
        );
        setLoadState("error");
      }
    }

    void loadWorkshops();

    return () => {
      controller.abort();
    };
  }, [retryKey]);

  const handleSelect = useCallback((workshop: WorkshopDTO) => {
    returnFocusRef.current = null;
    setSelected(workshop);
  }, []);

  const handleClose = useCallback(() => {
    setSelected(null);
  }, []);

  const toggleFavorite = useCallback(async (workshopId: string) => {
    if (favoriteRequestLock.current) return;

    const workshop = workshops.find((item) => item.id === workshopId);
    if (!workshop) return;

    favoriteRequestLock.current = true;
    setFavoriteRequestId(workshopId);
    setFavoriteError(null);

    try {
      const response = await fetch(
        `/api/favorites/${encodeURIComponent(workshopId)}`,
        { method: workshop.isFavorite ? "DELETE" : "POST" },
      );

      if (!response.ok) {
        throw new Error(
          response.status === 401
            ? "Войдите в аккаунт, чтобы изменить избранное."
            : "Не удалось изменить избранное. Попробуйте ещё раз.",
        );
      }

      setWorkshops((current) => current.map((item) =>
        item.id === workshopId
          ? { ...item, isFavorite: !workshop.isFavorite }
          : item,
      ));
    } catch (error) {
      setFavoriteError(
        error instanceof Error
          ? error.message
          : "Не удалось изменить избранное. Попробуйте ещё раз.",
      );
    } finally {
      favoriteRequestLock.current = false;
      setFavoriteRequestId(null);
    }
  }, [workshops]);

  const retryLoading = () => {
    setLoadError("");
    setLoadState("loading");
    setRetryKey((current) => current + 1);
  };

  if (loadState === "loading") {
    return <p role="status">Загрузка мастер-классов…</p>;
  }

  if (loadState === "error") {
    return (
      <div role="alert">
        <p>{loadError}</p>
        <button type="button" onClick={retryLoading}>Повторить</button>
      </div>
    );
  }

  if (workshops.length === 0) {
    return <p>Мастер-классы пока не добавлены</p>;
  }

  return (
    <>
      <section className="catalog-grid" aria-label="Мастер-классы">
        {workshops.map((workshop) => (
          <button
            key={workshop.id}
            type="button"
            className="card gallery-card"
            onClick={(event) => {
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
                sizes="(max-width: 35.99rem) calc(100vw - 2rem), (max-width: 53.99rem) calc((100vw - 4rem) / 2), (max-width: 74.99rem) calc((100vw - 7rem) / 3), 23rem"
                className="workshop-image-content"
              />
            </div>

            <p className="workshop-category">{workshop.category}</p>
            <h2>{workshop.title}</h2>
            <p>{workshop.summary}</p>
            <p>Длительность: {workshop.duration}</p>
            <p>Стоимость: {workshop.price} ₽</p>
            <span className="gallery-card-arrow" aria-hidden="true">→</span>
          </button>
        ))}
      </section>

      <PhotoMap workshops={workshops} onSelect={handleSelect} />

      {selected && (
        <PhotoModal
          workshop={selected}
          onClose={handleClose}
          returnFocusRef={returnFocusRef}
          isLoggedIn={status === "authenticated" && Boolean(user)}
          isFavorite={workshops.find((item) => item.id === selected.id)?.isFavorite ?? false}
          isFavoritePending={favoriteRequestId !== null}
          favoriteError={favoriteError}
          onToggleFavorite={() => toggleFavorite(selected.id)}
        />
      )}
    </>
  );
}
