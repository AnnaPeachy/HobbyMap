// Возвращает мастер-классы каталога и признак избранного для текущего пользователя.

import { NextResponse } from "next/server";
import { getCurrentUser } from "@/app/lib/current-user";
import { prisma } from "@/app/lib/prisma";

// Обрабатываем GET-запрос списка мастер-классов.
export async function GET() {
  try {
    // В отличие от учебного маршрута GET /api/places, здесь используются
    // реальные модели HobbyMap: Workshop и FavoriteWorkshop.
    const user = await getCurrentUser();

    // Выбираем только поля, которые используются карточками каталога.
    // Явный select исключает служебные поля и данные пользователя.
    const workshops = await prisma.workshop.findMany({
      select: {
        id: true,
        title: true,
        summary: true,
        category: true,
        duration: true,
        price: true,
        image: true,
        imageAlt: true,
        address: true,
        latitude: true,
        longitude: true,
      },
    });

    // Гостю избранное не загружаем; для пользователя берём только его связи.
    const favorites = user
      ? await prisma.favoriteWorkshop.findMany({
          where: { userId: user.id },
          select: { workshopId: true },
        })
      : [];

    const favoriteWorkshopIds = new Set(
      favorites.map((favorite) => favorite.workshopId),
    );

    // В HobbyMap координаты хранятся как Prisma Decimal, поэтому перед JSON
    // явно преобразуем их в числа для карточек и карты клиентского приложения.
    const responseWorkshops = workshops.map((workshop) => ({
      ...workshop,
      latitude: Number(workshop.latitude),
      longitude: Number(workshop.longitude),
      isFavorite: favoriteWorkshopIds.has(workshop.id),
    }));

    return NextResponse.json({ workshops: responseWorkshops });
  } catch {
    // Следуем стилю остальных API-маршрутов: не раскрываем детали серверной ошибки.
    return NextResponse.json(
      { errors: ["Внутренняя ошибка сервера"] },
      { status: 500 },
    );
  }
}
