// Проверяет сессию и загружает актуальные данные пользователя из базы.

import { prisma } from "./prisma";
import { readSession } from "./auth";

// Возвращаем только безопасные данные текущего пользователя.
export async function getCurrentUser() {
  // Сначала проверяем подпись и срок действия сессии.
  const session = await readSession();

  // Если сессии нет или она недействительна, возвращаем null.
  if (!session) {
    return null;
  }

  // Проверяем, существует ли пользователь в базе данных.
  // Выбираем только id, name и email, не возвращая passwordHash.
  return prisma.user.findUnique({
    where: {
      id: session.userId,
    },
    select: {
      id: true,
      name: true,
      email: true,
    },
  });
}