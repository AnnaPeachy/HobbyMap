
// Регистрирует пользователя, хеширует пароль и создаёт cookie-сессию.

import { Prisma } from "@prisma/client";
import { hash } from "bcrypt";
import { NextResponse } from "next/server";
import { createSession } from "@/app/lib/auth";
import { prisma } from "@/app/lib/prisma";
import { validateRegistration } from "@/app/lib/validation";

// Указываем среду Node.js, необходимую для bcrypt и Prisma.
export const runtime = "nodejs";

// Обрабатываем POST-запрос регистрации.
export async function POST(request: Request) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { errors: ["Некорректный формат JSON"] },
      { status: 400 },
    );
  }

  try {

    // Проверяем поля на сервере и нормализуем email.
    const validation = validateRegistration(body);

    // Если данные не прошли проверку, возвращаем ошибки.
    if (!validation.data) {
      return NextResponse.json(
        { errors: validation.errors },
        { status: 400 },
      );
    }

    // Получаем только проверенные данные регистрации.
    const { name, email, password } = validation.data;

    // Хешируем пароль перед сохранением в базе данных.
    const passwordHash = await hash(password, 12);

    // Создаём пользователя и выбираем только безопасные поля.
    const user = await prisma.user.create({
      data: {
        name,
        email,
        passwordHash,
      },
      select: {
        id: true,
        name: true,
        email: true,
      },
    });

    // Создаём подписанную сессию после успешной регистрации.
    await createSession({
      userId: user.id,
      name: user.name,
    });

    // Возвращаем данные пользователя без passwordHash.
    return NextResponse.json(
      { user },
      { status: 201 },
    );
  } catch (error) {
    // Обрабатываем конфликт уникального email.
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return NextResponse.json(
        { errors: ["Этот email уже зарегистрирован"] },
        { status: 409 },
      );
    }

    // Не раскрываем клиенту внутренние ошибки сервера.
    return NextResponse.json(
      { errors: ["Внутренняя ошибка сервера"] },
      { status: 500 },
    );
  }
}
