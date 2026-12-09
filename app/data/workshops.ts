
export type Workshop = {
  id: string;
  title: string;
  summary: string;
  category: string;
  duration: string;
  price: number;

  // ЛР № 3: добавили путь к локальной фотографии мастер-класса.
  image: string;

  // ЛР № 3: добавили альтернативный текст для доступности изображения.
  imageAlt: string;

  // ЛР № 3: добавили адрес места проведения для карточки и модального окна.
  address: string;

  // ЛР № 3: добавили широту и долготу для размещения меток на карте.
  // Координаты ниже являются учебными и приблизительными.
  latitude: number;
  longitude: number;
};

export const workshops: Workshop[] = [
  {
    id: "ceramics-cup",
    title: "Керамическая чашка",
    summary: "Создание собственной чашки из глины под руководством мастера.",
    category: "Керамика и лепка",
    duration: "2,5 часа",
    price: 1800,

    // ЛР № 3: фотография будет храниться в public/images/.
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

    // ЛР № 3: добавили фотографию и данные для карты.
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

    // ЛР № 3: добавили фотографию и координаты мастер-класса.
    image: "/images/jewerly.webp",
    imageAlt: "Материалы и инструменты для создания браслета своими руками",
    address: "Центральный район, Санкт-Петербург (учебный адрес)",
    latitude: 59.9298,
    longitude: 30.3486,
  },
];

// Эта функция нужна, чтобы находить мастер-класс по id из адреса страницы.
export function getWorkshop(id: string): Workshop | undefined {
  return workshops.find((workshop) => workshop.id === id);
}
