// Проверенные данные, которые можно использовать при регистрации.
export type RegistrationInput = {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
};

// Нормализуем email: удаляем пробелы по краям
// и приводим все символы к нижнему регистру.
export function normalizeEmail(value: string): string {
  return value.trim().toLowerCase();
}

// Проверяем данные регистрации, пришедшие от клиента.
// Тип unknown не позволяет считать входные данные безопасными заранее.
export function validateRegistration(value: unknown): {
  data: RegistrationInput | null;
  errors: string[];
} {
  const errors: string[] = [];

  // Проверяем, что запрос содержит объект, а не null или массив.
  if (
    typeof value !== "object" ||
    value === null ||
    Array.isArray(value)
  ) {
    return {
      data: null,
      errors: ["Некорректный формат данных"],
    };
  }

  // После проверки объекта рассматриваем его поля как неизвестные значения.
  const source = value as Record<string, unknown>;

  // Проверяем тип каждого поля до использования строковых методов.
  if (typeof source.name !== "string") {
    errors.push("Имя должно быть строкой");
  }

  if (typeof source.email !== "string") {
    errors.push("Email должен быть строкой");
  }

  if (typeof source.password !== "string") {
    errors.push("Пароль должен быть строкой");
  }

  if (typeof source.confirmPassword !== "string") {
    errors.push("Подтверждение пароля должно быть строкой");
  }

  // Если хотя бы одно поле имеет неверный тип,
  // не пытаемся преобразовать его в строку автоматически.
  if (errors.length > 0) {
    return {
      data: null,
      errors,
    };
  }

// После проверок типов явно указываем TypeScript,
// что все четыре значения являются строками
const data: RegistrationInput = {
  name: (source.name as string).trim(),
  email: normalizeEmail(source.email as string),
  password: source.password as string,
  confirmPassword: source.confirmPassword as string,
};

  // Проверяем длину имени после удаления пробелов по краям.
  if (data.name.length < 2 || data.name.length > 80) {
    errors.push("Имя должно содержать от 2 до 80 символов");
  }

  // Проверяем базовый формат email.
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
    errors.push("Некорректный email");
  }

  // Пароль должен содержать минимум 8 символов.
  if (data.password.length < 8) {
    errors.push("Пароль должен содержать не менее 8 символов");
  }

  // Проверяем совпадение пароля и его подтверждения.
  if (data.password !== data.confirmPassword) {
    errors.push("Пароли не совпадают");
  }

  // Возвращаем данные только в том случае, если ошибок нет.
  return {
    data: errors.length === 0 ? data : null,
    errors,
  };
}