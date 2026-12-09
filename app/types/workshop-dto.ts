// DTO соответствует безопасному JSON-контракту GET /api/workshops.
// В отличие от StudyPlaceDTO из методички, HobbyMap использует Workshop,
// а сервер дополняет запись персональным признаком isFavorite.
export type WorkshopDTO = {
  id: string;
  title: string;
  summary: string;
  category: string;
  duration: string;
  price: number;
  image: string;
  imageAlt: string;
  address: string;
  latitude: number;
  longitude: number;
  isFavorite: boolean;
};
