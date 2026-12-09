
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import type { KeyboardEvent } from "react";
import { useAuth } from "../../providers/AuthProvider";
import styles from "./styles.module.css";

// ЛР № 3: разделы приложения.
const links = [
  { href: "/start", label: "Главная" },
  { href: "/catalog", label: "Каталог" },
  { href: "/gallery", label: "Галерея" },
  { href: "/about", label: "О проекте" },
  { href: "/cabinet", label: "Кабинет" },
];

// ЛР № 3: определяем активную страницу.
function isActive(pathname: string, href: string): boolean {
  return pathname === href || pathname.startsWith(`${href}/`);
}

export default function BurgerMenu() {
  const pathname = usePathname();
  const { user, status, logout } = useAuth();

  const [open, setOpen] = useState(false);
  const panelRef = useRef<HTMLElement>(null);
  const openButtonRef = useRef<HTMLButtonElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  // ЛР № 3: закрываем меню.
  const closeMenu = useCallback(() => {
    setOpen(false);
  }, []);

  // ЛР № 3: фокусируем меню и обрабатываем Escape.
  useEffect(() => {
    if (!open) return;

    // ЛР № 3: сохраняем текущую кнопку для восстановления фокуса.
    const openButton = openButtonRef.current;

    // Не прокручиваем страницу при переводе фокуса внутрь панели.
    closeButtonRef.current?.focus({ preventScroll: true });

    const handleKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closeMenu();
      }
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);

      // ЛР № 3: возвращаем фокус на кнопку открытия меню.
      openButton?.focus({ preventScroll: true });
    };
  }, [open, closeMenu]);

  // ЛР № 3: удерживаем фокус внутри открытого меню.
  const keepFocusInside = (event: KeyboardEvent<HTMLElement>) => {
    if (event.key !== "Tab") return;

    const panel = panelRef.current;
    if (!panel) return;

    const focusable = panel.querySelectorAll<HTMLElement>(
      'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
    );

    if (focusable.length === 0) {
      event.preventDefault();
      return;
    }

    const first = focusable[0];
    const last = focusable[focusable.length - 1];

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (
      !event.shiftKey &&
      document.activeElement === last
    ) {
      event.preventDefault();
      first.focus();
    }
  };

  return (
    <>
      {/* ЛР № 3: шапка приложения. */}
      <header className={styles.siteHeader}>
        <Link className={styles.brand} href="/start">
          HobbyMap
        </Link>

        <button
          ref={openButtonRef}
          type="button"
          className={styles.openButton}
          aria-label={open ? "Меню открыто" : "Открыть меню"}
          aria-expanded={open}
          aria-controls="hobbymap-menu-panel"
          onClick={() => setOpen((previous) => !previous)}
        >
          {open ? "×" : "☰"}
        </button>
      </header>

      {open && (
        <div
          className={styles.overlay}
          onMouseDown={(event) => {
            // ЛР № 3: закрываем меню по нажатию на фон.
            if (event.target === event.currentTarget) {
              closeMenu();
            }
          }}
        >
          <section
            ref={panelRef}
            id="hobbymap-menu-panel"
            className={styles.panel}
            role="dialog"
            aria-modal="true"
            aria-label="Основное меню"
            onKeyDown={keepFocusInside}
          >
            <div className={styles.panelHeader}>
              <span className={styles.panelTitle}>Меню</span>

              <button
                ref={closeButtonRef}
                type="button"
                className={styles.closeButton}
                aria-label="Закрыть меню"
                onClick={closeMenu}
              >
                ×
              </button>
            </div>

            <nav aria-label="Разделы приложения">
              <ul className={styles.list}>
                {links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      aria-current={
                        isActive(pathname, link.href)
                          ? "page"
                          : undefined
                      }
                      onClick={closeMenu}
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            {/* ЛР № 3: действия для гостя и вошедшего пользователя. */}
            <div className={styles.authRow}>
              {status === "loading" ? (
                <span>Проверяем сессию…</span>
              ) : user ? (
                <>
                  <span className={styles.userName}>
                    Вы вошли как {user.name}
                  </span>

                  <button
                    type="button"
                    className={styles.authButton}
                    onClick={async () => {
                      try {
                        await logout();
                      } catch {
                        // Сообщаем об ошибке, не выдавая неуспешный выход за успешный.
                        window.alert("Не удалось выйти. Попробуйте ещё раз.");
                        return;
                      }
                      closeMenu();
                    }}
                  >
                    Выйти
                  </button>
                </>
              ) : (
                <Link
                  className={styles.authButton}
                  href="/auth/login"
                  onClick={closeMenu}
                >
                  Войти
                </Link>
              )}
            </div>
          </section>
        </div>
      )}
    </>
  );
}
