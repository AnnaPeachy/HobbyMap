// Подписывает, проверяет, устанавливает и удаляет cookie-сессию пользователя.

import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";

// Название cookie, используемой для авторизации в HobbyMap.
const COOKIE_NAME = "hobbymap_session";

// Срок действия сессии — 7 дней в секундах.
const SESSION_MAX_AGE = 60 * 60 * 24 * 7;

// Получаем секрет из переменных окружения.
// Если секрет не задан, запрещаем создание и проверку сессий.
function getSecret(): Uint8Array {
  const value = process.env.AUTH_SECRET;

  if (!value) {
    throw new Error("AUTH_SECRET is not configured");
  }

  return new TextEncoder().encode(value);
}

// Определяем минимальный набор данных, хранящихся в сессии.
// Пароль, email и passwordHash в JWT не помещаем.
export type SessionPayload = {
  userId: string;
  name: string;
};

// Создаём JWT и подписываем его секретом сервера.
async function signSession(payload: SessionPayload): Promise<string> {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(getSecret());
}

// Создаём сессию и сохраняем токен в защищённой cookie.
export async function createSession(
  payload: SessionPayload,
): Promise<void> {
  const token = await signSession(payload);
  const store = await cookies();

  store.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_MAX_AGE,
  });
}

// Получаем токен из cookie и проверяем его подпись и срок действия.
export async function readSession(): Promise<SessionPayload | null> {
  const token = (await cookies()).get(COOKIE_NAME)?.value;

  // Если cookie отсутствует, пользователь не авторизован.
  if (!token) {
    return null;
  }

  try {
    const { payload } = await jwtVerify(token, getSecret(), {
      algorithms: ["HS256"],
    });

    // Проверяем типы данных, полученных из JWT.
    if (
      typeof payload.userId !== "string" ||
      typeof payload.name !== "string"
    ) {
      return null;
    }

    // Возвращаем только разрешённые поля сессии.
    return {
      userId: payload.userId,
      name: payload.name,
    };
  } catch {
    // При ошибке подписи, формата или истечении срока
    // считаем пользователя неавторизованным.
    return null;
  }
}

// Удаляем cookie, завершая пользовательскую сессию.
export async function deleteSession(): Promise<void> {
  (await cookies()).delete(COOKIE_NAME);
}