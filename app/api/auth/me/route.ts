// Возвращает данные текущего пользователя или null для гостя.

import { NextResponse } from "next/server";
import { getCurrentUser } from "@/app/lib/current-user";

// Обрабатываем GET-запрос проверки авторизации.
export async function GET() {
  try {
    const user = await getCurrentUser();

    return NextResponse.json({ user });
  } catch {
    return NextResponse.json(
      { errors: ["Внутренняя ошибка сервера"] },
      { status: 500 },
    );
  }
}