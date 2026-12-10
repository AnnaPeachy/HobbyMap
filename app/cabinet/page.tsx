
"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useAuth } from "../providers/AuthProvider";
import type { WorkshopDTO } from "../types/workshop-dto";

type FavoriteState =
  | { userId: string; workshops: WorkshopDTO[] }
  | { userId: string; error: string };

// Показываем личный кабинет в зависимости от состояния пользователя.
export default function CabinetPage() {
  const { user, status, logout } = useAuth();
  const [favoriteState, setFavoriteState] = useState<FavoriteState | null>(null);
  const [pendingWorkshopId, setPendingWorkshopId] = useState<string | null>(null);
  const pendingRequest = useRef(false);
  const [favoriteActionError, setFavoriteActionError] = useState("");

  useEffect(() => {
    // Персональный API-запрос выполняется только после подтверждения сессии.
    if (status !== "authenticated" || !user) return;

    const currentUserId = user.id;
    const controller = new AbortController();

    async function loadFavorites() {
      try {
        // GET /api/workshops помечает избранное именно текущего пользователя.
        const response = await fetch("/api/workshops", {
          cache: "no-store",
          signal: controller.signal,
        });
        if (!response.ok) {
          throw new Error("Не удалось загрузить избранные мастер-классы.");
        }

        const data: { workshops: WorkshopDTO[] } = await response.json();
        setFavoriteState({
          userId: currentUserId,
          workshops: data.workshops.filter((workshop) => workshop.isFavorite),
        });
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") return;

        setFavoriteState({
          userId: currentUserId,
          error: error instanceof Error
            ? error.message
            : "Не удалось загрузить избранные мастер-классы.",
        });
      }
    }

    void loadFavorites();
    return () => controller.abort();
  }, [status, user]);

  async function removeFavorite(workshopId: string) {
    if (pendingRequest.current) return;

    pendingRequest.current = true;
    setPendingWorkshopId(workshopId);
    setFavoriteActionError("");

    try {
      const response = await fetch(
        `/api/favorites/${encodeURIComponent(workshopId)}`,
        { method: "DELETE" },
      );
      if (!response.ok) {
        throw new Error("Не удалось удалить мастер-класс из избранного.");
      }

      // Убираем карточку из интерфейса только после успешного удаления в БД.
      if (user) {
        setFavoriteState((current) =>
          current && "workshops" in current && current.userId === user.id
            ? {
                ...current,
                workshops: current.workshops.filter((item) => item.id !== workshopId),
              }
            : current,
        );
      }
    } catch (error) {
      setFavoriteActionError(
        error instanceof Error
          ? error.message
          : "Не удалось удалить мастер-класс из избранного.",
      );
    } finally {
      pendingRequest.current = false;
      setPendingWorkshopId(null);
    }
  }

  if (status === "loading") {
    return (
      <main className="cabinet-page">
        <h1>Личный кабинет</h1>
        <p>Проверяем сессию…</p>
      </main>
    );
  }

  // Если пользователь не вошёл, показываем гостевой экран.
  if (!user) {
    return (
      // Добавили className для оформления гостевого экрана.
      <main className="cabinet-page">
        <h1>Личный кабинет</h1>
        <p>Пользователь отсутствует.</p>
        <Link href="/auth/login">Перейти ко входу</Link>
      </main>
    );
  }

  const userFavorites = favoriteState?.userId === user.id
    ? favoriteState
    : null;

  // Если пользователь вошёл, показываем его данные и кнопку выхода.
  return (
    // Добавили такой же класс для экрана авторизованного пользователя.
    <main className="cabinet-page">
      <h1>Личный кабинет</h1>

      <dl className="profile-list">
        <dt>Имя</dt>
        <dd>{user.name}</dd>

        <dt>Email</dt>
        <dd>{user.email}</dd>
      </dl>

      <button type="button" onClick={logout}>
        Выйти
      </button>

      <section className="cabinet-favorites" aria-labelledby="cabinet-favorites-title">
        <h2 id="cabinet-favorites-title">Мои избранные мастер-классы</h2>

        {!userFavorites ? (
          <p role="status">Загрузка избранного…</p>
        ) : "error" in userFavorites ? (
          <p className="form-error" role="alert">{userFavorites.error}</p>
        ) : userFavorites.workshops.length === 0 ? (
          <p>
            В избранном пока пусто. Выберите мастер-классы в{" "}
            <Link href="/gallery">галерее</Link>.
          </p>
        ) : (
          <div className="catalog-grid">
            {userFavorites.workshops.map((workshop) => (
              <article className="card favorite-workshop-card" key={workshop.id}>
                <div className="workshop-image">
                  <Image
                    src={workshop.image}
                    alt={workshop.imageAlt}
                    width={600}
                    height={400}
                    sizes="(max-width: 35.99rem) calc(100vw - 2rem), (max-width: 53.99rem) calc((100vw - 4rem) / 2), 23rem"
                    className="workshop-image-content"
                  />
                </div>
                <p className="workshop-category">{workshop.category}</p>
                <h3>{workshop.title}</h3>
                <p>Длительность: {workshop.duration}</p>
                <p>Стоимость: {workshop.price} ₽</p>
                <div className="favorite-card-actions">
                  <Link href={`/catalog/${encodeURIComponent(workshop.id)}`}>
                    Подробнее
                  </Link>
                  <button
                    type="button"
                    className="favorite-button"
                    disabled={pendingWorkshopId !== null}
                    onClick={() => void removeFavorite(workshop.id)}
                  >
                    {pendingWorkshopId === workshop.id
                      ? "Удаляем…"
                      : "Убрать из избранного"}
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}

        {favoriteActionError && (
          <p className="form-error" role="alert">{favoriteActionError}</p>
        )}
      </section>
    </main>
  );
}
