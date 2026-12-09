
"use client";

import Link from "next/link";
import { useAuth } from "../providers/AuthProvider";

// Показываем личный кабинет в зависимости от состояния пользователя.
export default function CabinetPage() {
  const { user, status, logout } = useAuth();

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
    </main>
  );
}
