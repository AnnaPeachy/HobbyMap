
"use client";

import Image from "next/image";
import Link from "next/link";
import { createPortal } from "react-dom";
import {
  useEffect,
  useRef,
  useSyncExternalStore,
} from "react";
import type { RefObject } from "react";
import type { WorkshopDTO } from "../../types/workshop-dto";

// ЛР № 3: определяем готовность клиентского DOM без setState в эффекте.
const subscribeToMount = () => () => {};
const getClientSnapshot = () => true;
const getServerSnapshot = () => false;

type PhotoModalProps = {
  workshop: WorkshopDTO;
  onClose: () => void;
  returnFocusRef: RefObject<HTMLButtonElement | null>;
  isLoggedIn: boolean;
  isFavorite: boolean;
  isFavoritePending: boolean;
  favoriteError: string | null;
  onToggleFavorite: () => void;
};

export default function PhotoModal({
  workshop,
  onClose,
  returnFocusRef,
  isLoggedIn,
  isFavorite,
  isFavoritePending,
  favoriteError,
  onToggleFavorite,
}: PhotoModalProps) {
  // ЛР № 3: определяем, доступен ли DOM браузера после гидратации.
  const mounted = useSyncExternalStore(
    subscribeToMount,
    getClientSnapshot,
    getServerSnapshot
  );

  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const titleId = "workshop-modal-title";

  useEffect(() => {
    if (!mounted) {
      return;
    }

    // ЛР № 3: сохраняем элемент для возврата фокуса до очистки эффекта.
    const elementToRestore = returnFocusRef.current;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    // ЛР № 3: переносим фокус внутрь модального окна.
    // Предотвращаем ненужную прокрутку страницы при переводе фокуса в окно.
    closeButtonRef.current?.focus({ preventScroll: true });

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }

      // ЛР № 3: удерживаем фокус внутри диалога при навигации с клавиатуры.
      if (event.key === "Tab") {
        const dialog = document.getElementById(
          "workshop-photo-dialog"
        );

        if (!dialog) {
          return;
        }

        const focusableElements =
          dialog.querySelectorAll<HTMLElement>(
            'button:not([disabled]), a[href], input:not([disabled]), [tabindex]:not([tabindex="-1"])'
          );

        if (focusableElements.length === 0) {
          event.preventDefault();
          return;
        }

        const first = focusableElements[0];
        const last = focusableElements[focusableElements.length - 1];

        if (
          event.shiftKey &&
          (document.activeElement === first ||
            !dialog.contains(document.activeElement))
        ) {
          event.preventDefault();
          last.focus();
        } else if (
          !event.shiftKey &&
          (document.activeElement === last ||
            !dialog.contains(document.activeElement))
        ) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      // ЛР № 3: удаляем обработчик и восстанавливаем прокрутку.
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;

      // ЛР № 3: возвращаем фокус на элемент, открывший окно.
      // Если окно открыто с карты, ссылка может отсутствовать.
      elementToRestore?.focus({ preventScroll: true });
    };
  }, [mounted, onClose, returnFocusRef]);

  // ЛР № 3: портал создаётся только на клиенте.
  if (!mounted) {
    return null;
  }

  return createPortal(
    <div
      className="photo-modal-overlay"
      onMouseDown={(event) => {
        // ЛР № 3: закрываем окно при нажатии на фон.
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <section
        id="workshop-photo-dialog"
        className="photo-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
      >
        <button
          ref={closeButtonRef}
          type="button"
          className="photo-modal-close"
          onClick={onClose}
          aria-label="Закрыть окно"
        >
          ×
        </button>

        <div className="photo-modal-image">
          <Image
            src={workshop.image}
            alt={workshop.imageAlt}
            width={900}
            height={600}
            className="photo-modal-image-content"
          />
        </div>

        <p className="workshop-category">{workshop.category}</p>

        <h2 id={titleId}>{workshop.title}</h2>

        <p>{workshop.summary}</p>

        <div className="photo-modal-details">
          <p>
            <strong>Длительность:</strong> {workshop.duration}
          </p>

          <p>
            <strong>Стоимость:</strong> {workshop.price} ₽
          </p>

          <p>
            <strong>Место проведения:</strong> {workshop.address}
          </p>
        </div>

        {/* ЛР № 3: действие избранного зависит от авторизации. */}
        <div className="favorite-actions">
          {isLoggedIn ? (
            <button
              type="button"
              className="favorite-button"
              onClick={onToggleFavorite}
              disabled={isFavoritePending}
              aria-pressed={isFavorite}
            >
              {isFavoritePending
                ? "Сохранение…"
                : isFavorite
                ? "Убрать из избранного"
                : "Добавить в избранное"}
            </button>
          ) : (
            <div className="favorite-guest">
              <p>
                Войдите, чтобы добавлять мастер-классы в избранное.
              </p>

              <Link
                href="/auth/login"
                className="favorite-button"
              >
                Войти
              </Link>
            </div>
          )}
          {favoriteError && (
            <p role="alert" aria-live="assertive">
              {favoriteError}
            </p>
          )}
        </div>
      </section>
    </div>,
    document.body
  );
}
