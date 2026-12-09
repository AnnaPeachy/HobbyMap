1. Каталог мастер-классов
GET /api/workshops

Назначение: получение списка мастер-классов из PostgreSQL.

Успешный статус: 200 OK.

Формат ответа:
{
  "workshops": [
    {
      "id": "ceramics-cup",
      "title": "Керамическая чашка",
      "summary": "Создание собственной чашки из глины под руководством мастера.",
      "category": "Керамика и лепка",
      "duration": "2,5 часа",
      "price": 1800,
      "image": "/images/ceramics-cup.webp",
      "imageAlt": "Создание керамической чашки из глины на мастер-классе",
      "address": "Центральный район, Санкт-Петербург",
      "latitude": 59.9343,
      "longitude": 30.3351,
      "isFavorite": false
    }
  ]
}


Ошибки:

- 500 Internal Server Error — ошибка получения данных из базы.

Авторизация необязательна. Для гостя isFavorite всегда false, для авторизованного пользователя значение определяется по его записям в избранном.

2. Получение текущего пользователя
GET /api/auth/me

Назначение: проверка авторизации и получение данных текущего пользователя.

Успешный статус: 200 OK.

Авторизованный пользователь:
{
  "user": {
    "id": "uuid-пользователя",
    "name": "Анна",
    "email": "anna@example.com"
  }
}


Неавторизованный пользователь:
{
  "user": null
}


Ошибки:

- 500 Internal Server Error — ошибка сервера или базы данных.

Отсутствие авторизации не считается ошибкой: сервер возвращает 200 и user: null.
3. Вход в систему
POST /api/auth/login

Назначение: авторизация зарегистрированного пользователя.

Входные данные:
{
  "email": "anna@example.com",
  "password": "password123"
}


Успешный статус: 200 OK.

Ответ:
{
  "user": {
    "id": "uuid-пользователя",
    "name": "Анна",
    "email": "anna@example.com"
  }
}


Ошибки:
- 400 Bad Request — некорректные входные данные.
- 401 Unauthorized — неверный email или пароль.
- 500 Internal Server Error — внутренняя ошибка сервера.
При успешном входе сервер также устанавливает cookie сессии.
4. Регистрация
POST /api/auth/register

Назначение: создание новой учётной записи.

Входные данные:
{
  "name": "Анна",
  "email": "anna@example.com",
  "password": "password123",
  "confirmPassword": "password123"
}


Успешный статус: 201 Created.

Ответ:
{
  "user": {
    "id": "uuid-пользователя",
    "name": "Анна",
    "email": "anna@example.com"
  }
}


Ошибки:
- 400 Bad Request — ошибка валидации, например слишком короткий пароль или несовпадение паролей.
- 409 Conflict — пользователь с таким email уже существует.
- 500 Internal Server Error — внутренняя ошибка сервера.
После успешной регистрации сервер создаёт сессию и устанавливает cookie.
5. Выход из системы
POST /api/auth/logout

Назначение: завершение пользовательской сессии.

Успешный статус: 200 OK.

Ответ:
{
  "ok": true
}


Ошибки:

- 500 Internal Server Error — ошибка при завершении сессии.

Авторизация для вызова не обязательна: сервер должен иметь возможность удалить cookie даже при отсутствии действующей сессии.
6. Добавление в избранное
POST /api/favorites/:workshopId

Назначение: добавление мастер-класса в избранное текущего пользователя.

Пример URL:
/api/favorites/ceramics-cup


Входные данные: идентификатор передаётся в URL, тело запроса не требуется.

Успешный статус: 201 Created.

Фактический формат ответа из присланного кода:
{
  "favorite": {
    "userId": "uuid-пользователя",
    "workshopId": "ceramics-cup",
    "createdAt": "2026-12-09T12:00:00.000Z"
  }
}


Ошибки:
- 401 Unauthorized — пользователь не авторизован.
- 404 Not Found — мастер-класс не найден.
- 500 Internal Server Error — ошибка сервера или базы данных.
Повторное добавление не создаёт дубликат благодаря upsert.
7. Удаление из избранного
DELETE /api/favorites/:workshopId

Назначение: удаление мастер-класса из избранного текущего пользователя.

Успешный статус: 200 OK.

Фактический формат ответа:
{
  "deleted": 1
}


Возможные значения deleted:
- 1 — запись удалена.
- 0 — запись отсутствовала.
Ошибки:
- 401 Unauthorized — пользователь не авторизован.
- 500 Internal Server Error — ошибка сервера или базы данных.
Здесь важно: в текущей реализации удаление не возвращает 404, если мастер-класс не найден в избранном. Используется deleteMany, поэтому возвращается deleted: 0.

8. Описания DTO
DTO (Data Transfer Object) — структура данных, которую сервер передаёт клиенту. Она определяет, какие именно поля доступны интерфейсу.

UserDTO
export type UserDTO = {
  id: string;
  name: string;
  email: string;
};

Пароль и passwordHash никогда не передаются клиенту.

WorkshopDTO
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


Координаты должны быть обычными числами, поскольку в Prisma они хранятся в формате Decimal.
9. Сводная таблица контрактов
Маршрут	Успех	Ошибки
GET /api/workshops	200	500
GET /api/auth/me	200	500
POST /api/auth/login	200	400, 401, 500
POST /api/auth/register	201	400, 409, 500
POST /api/auth/logout	200	500
POST /api/favorites/:id	201	401, 404, 500
DELETE /api/favorites/:id	200	401, 500