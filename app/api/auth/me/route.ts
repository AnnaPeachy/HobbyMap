// Возвращает данные текущего пользователя или null для гостя.

import { NextResponse } from "next/server";
import { getCurrentUser } from "@/app/lib/current-user";

// Обрабатываем GET-запрос проверки авторизации.
export async function GET() {
  // Проверяем сессию и получаем пользователя из базы.
  const user = await getCurrentUser();

  // Возвращаем безопасные данные пользователя.
  return NextResponse.json({ user });
}