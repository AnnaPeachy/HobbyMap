
"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { useAuth } from "../../providers/AuthProvider";

// Обрабатываем вход и переход в галерею после успешной авторизации.
export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();

  // Храним значения полей и текст ошибки в состоянии формы.
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    // Отменяем перезагрузку страницы при отправке формы.
    event.preventDefault();
    setError("");

    // Проверяем длину пароля для обратной связи пользователю.
    if (password.length < 8) {
      setError("Введите не менее 8 символов.");
      return;
    }

    setIsSubmitting(true);
    try {
      await login({ email: email.trim(), password });
      router.push("/gallery");
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Не удалось войти. Попробуйте ещё раз.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="form-page">
      <h1>Вход</h1>

      <form className="auth-form" onSubmit={handleSubmit}>
        <label htmlFor="email">Email</label>
        <input
          id="email"
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          autoComplete="email"
          required
        />

        <label htmlFor="password">Пароль</label>
        <input
          id="password"
          type="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          autoComplete="current-password"
          minLength={8}
          required
        />

        {error ? <p className="form-error">{error}</p> : null}

        <button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Входим…" : "Войти в личный кабинет"}
        </button>
      </form>

      <p>
        Нет учетной записи? <Link href="/auth/register">Регистрация</Link>
      </p>
    </main>
  );
}
