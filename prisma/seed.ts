// Идемпотентно заполняет локальную базу HobbyMap начальными данными.

import "dotenv/config";
import { Prisma, PrismaClient } from "@prisma/client";
import { hash } from "bcrypt";

// Для отдельного seed-процесса создаём собственный экземпляр Prisma Client.
const prisma = new PrismaClient();

// Описываем три мастер-класса из массива workshops проекта HobbyMap.
// Координаты передаём как числа, а ниже преобразуем в Prisma.Decimal.
const workshops = [
  {
    id: "ceramics-cup",
    title: "Керамическая чашка",
    summary: "Создание собственной чашки из глины под руководством мастера.",
    category: "Керамика и лепка",
    duration: "2,5 часа",
    price: 1800,
    image: "/images/ceramics-cup.webp",
    imageAlt: "Создание керамической чашки из глины на мастер-классе",
    address: "Центральный район, Санкт-Петербург (учебный адрес)",
    latitude: 59.9343,
    longitude: 30.3351,
  },
  {
    id: "linocut",
    title: "Первая линогравюра",
    summary: "Знакомство с линогравюрой и создание собственного оттиска.",
    category: "Рисование и печатная графика",
    duration: "2 часа",
    price: 1500,
    image: "/images/linocut.webp",
    imageAlt: "Создание графического оттиска методом линогравюры",
    address: "Центральный район, Санкт-Петербург (учебный адрес)",
    latitude: 59.9371,
    longitude: 30.3475,
  },
  {
    id: "jewelry",
    title: "Браслет своими руками",
    summary: "Создание простого украшения из бусин и декоративных элементов.",
    category: "Украшения и аксессуары",
    duration: "1,5 часа",
    price: 1200,
    image: "/images/jewerly.webp",
    imageAlt: "Материалы и инструменты для создания браслета своими руками",
    address: "Центральный район, Санкт-Петербург (учебный адрес)",
    latitude: 59.9298,
    longitude: 30.3486,
  },

  {
  id: "painting-canvas",
  title: "Живопись на холсте",
  summary: "Творческий мастер-класс по созданию собственной картины на холсте. Участники познакомятся с основами живописи и попробуют различные техники работы с красками.",
  category: "Рисование",
  duration: "2 часа",
  price: 1800,
  image: "/images/painting.png",
  imageAlt: "Мастер-класс по живописи на холсте",
  address: "Центральный район, Санкт-Петербург (учебный адрес)",
latitude: 59.9298,
longitude: 30.3486,
},
{
  id: "photo-workshop",
  title: "Основы фотографии",
  summary: "Практический мастер-класс для знакомства с основами фотографии, композицией, освещением и настройками камеры.",
  category: "Фотография",
  duration: "2 часа",
  price: 1600,
  image: "/images/photo.png",
  imageAlt: "Мастер-класс по фотографии",
  address: "Центральный район, Санкт-Петербург (учебный адрес)",
  latitude: 59.9410,
longitude: 30.3400,
},
{
  id: "ceramics",
  title: "Керамика",
  summary: "Знакомство с основами ручной лепки и работой с глиной. Участники создадут собственное керамическое изделие.",
  category: "Керамика и лепка",
  duration: "2 часа",
  price: 1700,
  image: "/images/ceramics.png",
  imageAlt: "Мастер-класс по керамике",
  address: "Центральный район, Санкт-Петербург (учебный адрес)",
  latitude: 59.9285,
longitude: 30.3350,
},
{
  id: "guitar-beginners",
  title: "Игра на гитаре для новичков",
  summary: "Знакомство с акустической гитарой, базовыми аккордами и простыми приёмами игры. Подходит для начинающих без музыкальной подготовки.",
  category: "Музыка",
  duration: "1,5 часа",
  price: 1500,
  image: "/images/music.png",
  imageAlt: "Мастер-класс по игре на гитаре",
  address: "Центральный район, Санкт-Петербург (учебный адрес)",
  latitude: 59.9320,
longitude: 30.3550,
},
{
  id: "shopper-painting",
  title: "Роспись шопера",
  summary: "Мастер-класс по созданию уникального дизайна тканевой сумки. Участники освоят основы росписи по текстилю и украсят собственный шопер.",
  category: "Роспись и декор",
  duration: "2 часа",
  price: 1400,
  image: "/images/shopper.png",
  imageAlt: "Мастер-класс по росписи шопера",
  address: "Центральный район, Санкт-Петербург (учебный адрес)",
  latitude: 59.9440,
longitude: 30.3300,
},
{
  id: "resin-jewelry",
  title: "Украшения из эпоксидной смолы",
  summary: "Создание авторских украшений из эпоксидной смолы. Участники познакомятся с материалами и изготовят собственное украшение.",
  category: "Украшения и аксессуары",
  duration: "2 часа",
  price: 1600,
  image: "/images/jewerly-smola.png",
  imageAlt: "Мастер-класс по созданию украшений из эпоксидной смолы",
  address: "Центральный район, Санкт-Петербург (учебный адрес)",
  latitude: 59.9250,
longitude: 30.3420,
},
];

async function main() {
  // Хешируем демонстрационный пароль перед сохранением пользователя.
  // В базу записывается только хеш, исходный пароль не сохраняется.
  const passwordHash = await hash("HobbyMap_Demo_2026!", 12);

  // Создаём или обновляем демонстрационного пользователя по уникальному email.
  const user = await prisma.user.upsert({
    where: { email: "student@hobbymap.test" },
    update: {
      name: "Демонстрационный пользователь",
      passwordHash,
    },
    create: {
      name: "Демонстрационный пользователь",
      email: "student@hobbymap.test",
      passwordHash,
    },
  });

  // Создаём или обновляем каждый мастер-класс по его уникальному id.
  for (const workshop of workshops) {
    await prisma.workshop.upsert({
      where: { id: workshop.id },
      update: {
        ...workshop,
        // Prisma Decimal используется для хранения координат в PostgreSQL.
        latitude: new Prisma.Decimal(workshop.latitude),
        longitude: new Prisma.Decimal(workshop.longitude),
      },
      create: {
        ...workshop,
        latitude: new Prisma.Decimal(workshop.latitude),
        longitude: new Prisma.Decimal(workshop.longitude),
      },
    });
  }

  // Находим мастер-класс, который добавим в избранное демонстрационного пользователя.
  const favoriteWorkshop = await prisma.workshop.findUniqueOrThrow({
    where: { id: "ceramics-cup" },
  });

  // Создаём или обновляем связь по составному первичному ключу.
  // Повторный запуск не создаст дубликат избранного.
  await prisma.favoriteWorkshop.upsert({
    where: {
      userId_workshopId: {
        userId: user.id,
        workshopId: favoriteWorkshop.id,
      },
    },
    update: {},
    create: {
      userId: user.id,
      workshopId: favoriteWorkshop.id,
    },
  });

  // Выводим результат без пароля и его хеша.
  console.log("Seed complete: 1 user, 9 workshops, 1 favorite");
}

// Обрабатываем ошибки и закрываем соединение с PostgreSQL.
main()
  .catch((error) => {
    console.error("Seed failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });