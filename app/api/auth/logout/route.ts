// Завершает пользовательскую сессию удалением cookie.

import { NextResponse } from "next/server";
import { deleteSession } from "@/app/lib/auth";

// Обрабатываем POST-запрос выхода.
export async function POST() {
  // Удаляем cookie сессии.
  await deleteSession();

  // Подтверждаем успешный выход.
  return NextResponse.json({ ok: true });
}