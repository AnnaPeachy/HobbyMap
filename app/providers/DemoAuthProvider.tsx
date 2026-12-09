
"use client";

import {
  createContext,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";

// Описываем данные учебного пользователя HobbyMap.
export type DemoUser = {
  name: string;
  email: string;
};

// Определяем данные и функции, доступные через контекст.
type DemoAuthContextValue = {
  user: DemoUser | null;
  login: (email: string) => void;
  register: (name: string, email: string) => void;
  logout: () => void;
};

const DemoAuthContext = createContext<DemoAuthContextValue | null>(null);

// Провайдер передаёт состояние пользователя всем вложенным страницам.
export default function DemoAuthProvider({
  children,
}: Readonly<{ children: ReactNode }>) {
  const [user, setUser] = useState<DemoUser | null>(null);

  // Обновляем значение контекста при изменении пользователя.
  const value = useMemo<DemoAuthContextValue>(
    () => ({
      user,

      login(email) {
        const name = email.split("@")[0]?.trim() || "Пользователь";
        setUser({ name, email });
      },

      register(name, email) {
        setUser({ name: name.trim(), email });
      },

      logout() {
        setUser(null);
      },
    }),
    [user],
  );

  return (
    <DemoAuthContext.Provider value={value}>
      {children}
    </DemoAuthContext.Provider>
  );
}

// Получаем контекст и сообщаем об ошибке, если провайдер не подключён.
export function useDemoAuth(): DemoAuthContextValue {
  const context = useContext(DemoAuthContext);

  if (!context) {
    throw new Error(
      "useDemoAuth должен использоваться внутри DemoAuthProvider",
    );
  }

  return context;
}
