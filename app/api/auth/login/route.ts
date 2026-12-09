
// Проверяет email и пароль, затем создаёт сессию пользователя.

import { compare } from "bcrypt";
import { NextResponse } from "next/server";
import { createSession } from "@/app/lib/auth";
import { prisma } from "@/app/lib/prisma";
import { normalizeEmail } from "@/app/lib/validation";

// Используем Node.js для работы с bcrypt и Prisma.
export const runtime = "nodejs";

// Обрабатываем POST-запрос входа.
export async function POST(request: Request) {
  try {
    // Получаем непроверенные данные запроса.
    const body: unknown = await request.json();

    // Проверяем, что тело запроса является объектом.
    if (
      typeof body !== "object" ||
      body === null ||
      Array.isArray(body)
    ) {
      return NextResponse.json(
        { errors: ["Некорректный формат данных"] },
        { status: 400 },
      );
    }

    const source = body as Record<string, unknown>;

    // Проверяем типы email и password.
    if (
      typeof source.email !== "string" ||
      typeof source.password !== "string"
    ) {
      return NextResponse.json(
        { errors: ["Email и пароль должны быть строками"] },
        { status: 400 },
      );
    }

    // Нормализуем email, пароль оставляем без изменений.
    const email = normalizeEmail(source.email);
    const password = source.password;

    // Проверяем, что обязательные поля заполнены.
    if (!email || !password) {
      return NextResponse.json(
        { errors: ["Заполните email и пароль"] },
        { status: 400 },
      );
    }

    // Ищем пользователя по нормализованному email.
    const account = await prisma.user.findUnique({
      where: { email },
    });

    // Проверяем пароль по сохранённому хешу.
    // Для отсутствующего пользователя и неверного пароля
    // возвращаем одинаковое сообщение.
    if (
      !account ||
      !(await compare(password, account.passwordHash))
    ) {
      return NextResponse.json(
        { errors: ["Неверный email или пароль"] },
        { status: 401 },
      );
    }

    // Создаём сессию после успешной проверки данных.
    await createSession({
      userId: account.id,
      name: account.name,
    });

    // Формируем безопасный объект без passwordHash.
    const user = {
      id: account.id,
      name: account.name,
      email: account.email,
    };

    return NextResponse.json({ user });
  } catch {
    // Не раскрываем внутренние ошибки и секретные данные.
    return NextResponse.json(
      { errors: ["Внутренняя ошибка сервера"] },
      { status: 500 },
    );
  }
}
