
"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { useDemoAuth } from "../../providers/DemoAuthProvider";

// Создаём учебного пользователя после проверки формы регистрации.
export default function RegisterPage() {
  const router = useRouter();
  const { register } = useDemoAuth();

  // Храним значения полей и сообщение об ошибке.
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [error, setError] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    // Отменяем стандартную отправку формы с перезагрузкой страницы.
    event.preventDefault();
    setError("");

    // Проверяем минимальную длину пароля.
    if (password.length < 8) {
      setError("Пароль должен содержать не менее 8 символов.");
      return;
    }

    // Не создаём пользователя, если пароли различаются.
    if (password !== confirmation) {
      setError("Введённые пароли не совпадают.");
      return;
    }

    // Создаём учебное состояние пользователя без записи в базу данных.
    register(name, email.trim());

    // После успешной проверки открываем личный кабинет.
    router.push("/cabinet");
  }

  return (
    <main className="form-page">
      <h1>Регистрация</h1>

      <p className="demo-warning">
        Данные не записываются в базу данных,
        а пароль не сохраняется.
      </p>

      <form className="auth-form" onSubmit={handleSubmit}>
        <label htmlFor="name">Имя</label>
        <input
          id="name"
          type="text"
          value={name}
          onChange={(event) => setName(event.target.value)}
          autoComplete="name"
          required
        />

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
          autoComplete="new-password"
          minLength={8}
          required
        />

        <label htmlFor="confirmation">Повторите пароль</label>
        <input
          id="confirmation"
          type="password"
          value={confirmation}
          onChange={(event) => setConfirmation(event.target.value)}
          autoComplete="new-password"
          minLength={8}
          required
        />

        {error ? <p className="form-error">{error}</p> : null}

        <button type="submit">Создать учетную запись</button>
      </form>

      <p>
        Уже есть учебная запись? <Link href="/auth/login">Войти</Link>
      </p>
    </main>
  );
}
