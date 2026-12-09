// Защищает добавление и удаление мастер-классов из избранного.

import { NextResponse } from "next/server";
import { getCurrentUser } from "@/app/lib/current-user";
import { prisma } from "@/app/lib/prisma";

// Описываем параметры динамического маршрута.
// workshopId — идентификатор мастер-класса из URL.
type RouteParams = {
  params: Promise<{ workshopId: string }>;
};

// Добавляем мастер-класс в избранное.
export async function POST(
  _request: Request,
  context: RouteParams,
) {
  // Проверяем, авторизован ли пользователь.
  const user = await getCurrentUser();

  // Если пользователь не авторизован, запрещаем операцию.
  if (!user) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401 },
    );
  }

  // Получаем идентификатор мастер-класса из URL.
  const { workshopId } = await context.params;

  // Проверяем, существует ли такой мастер-класс в базе.
  const workshop = await prisma.workshop.findUnique({
    where: { id: workshopId },
    select: { id: true },
  });

  // Если мастер-класс не найден, возвращаем 404.
  if (!workshop) {
    return NextResponse.json(
      { error: "Workshop not found" },
      { status: 404 },
    );
  }

  // Добавляем запись в избранное.
  // Upsert не создаёт дубликат при повторном запросе.
  const favorite = await prisma.favoriteWorkshop.upsert({
    where: {
      userId_workshopId: {
        userId: user.id,
        workshopId,
      },
    },
    update: {},
    create: {
      userId: user.id,
      workshopId,
    },
  });

  return NextResponse.json(
    { favorite },
    { status: 201 },
  );
}

// Удаляем мастер-класс из избранного.
export async function DELETE(
  _request: Request,
  context: RouteParams,
) {
  // Проверяем авторизацию пользователя.
  const user = await getCurrentUser();

  // Неавторизованный пользователь не может менять избранное.
  if (!user) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401 },
    );
  }

  // Получаем идентификатор мастер-класса из URL.
  const { workshopId } = await context.params;

  // Удаляем только запись текущего пользователя.
  const result = await prisma.favoriteWorkshop.deleteMany({
    where: {
      userId: user.id,
      workshopId,
    },
  });

  return NextResponse.json({
    deleted: result.count,
  });
}