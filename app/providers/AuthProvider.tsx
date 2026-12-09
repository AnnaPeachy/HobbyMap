"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

export type AuthUser = {
  id: string;
  name: string;
  email: string;
};

export type AuthStatus = "loading" | "authenticated" | "unauthenticated";

type Credentials = {
  email: string;
  password: string;
};

type AuthContextValue = {
  user: AuthUser | null;
  status: AuthStatus;
  register: (data: { name: string; confirmPassword: string } & Credentials) => Promise<void>;
  login: (data: Credentials) => Promise<void>;
  logout: () => Promise<void>;
  refresh: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

async function getServerError(response: Response, fallback: string) {
  try {
    const body: unknown = await response.json();
    if (
      typeof body === "object" &&
      body !== null &&
      "errors" in body &&
      Array.isArray(body.errors)
    ) {
      const message = body.errors.find(
        (error): error is string => typeof error === "string",
      );
      if (message) return message;
    }
  } catch {
    // Используем нейтральное сообщение, если ответ не содержит JSON ошибки.
  }

  return fallback;
}

// В отличие от учебного DemoAuthProvider, состояние здесь синхронизируется
// с существующими API и HttpOnly cookie сессии, которую клиент не читает.
export default function AuthProvider({
  children,
}: Readonly<{ children: ReactNode }>) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [status, setStatus] = useState<AuthStatus>("loading");

  const refresh = useCallback(async () => {
    try {
      const response = await fetch("/api/auth/me", {
        method: "GET",
        cache: "no-store",
      });
      if (!response.ok) {
        throw new Error("Не удалось проверить сессию.");
      }

      const body: { user?: AuthUser | null } = await response.json();
      const currentUser = body.user ?? null;
      setUser(currentUser);
      setStatus(currentUser ? "authenticated" : "unauthenticated");
    } catch {
      setUser(null);
      setStatus("unauthenticated");
    }
  }, []);

  useEffect(() => {
    let active = true;

    // Начальную проверку сессии выполняем в эффекте монтирования провайдера.
    void fetch("/api/auth/me", { method: "GET", cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) {
          throw new Error("Не удалось проверить сессию.");
        }
        const body: { user?: AuthUser | null } = await response.json();
        if (!active) return;
        const currentUser = body.user ?? null;
        setUser(currentUser);
        setStatus(currentUser ? "authenticated" : "unauthenticated");
      })
      .catch(() => {
        if (!active) return;
        setUser(null);
        setStatus("unauthenticated");
      });

    return () => {
      active = false;
    };
  }, []);

  const login = useCallback(async (data: Credentials) => {
    const response = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (!response.ok) {
      throw new Error(
        await getServerError(response, "Не удалось войти. Попробуйте ещё раз."),
      );
    }

    const body: { user: AuthUser } = await response.json();
    setUser(body.user);
    setStatus("authenticated");
  }, []);

  const register = useCallback(async (data: { name: string; confirmPassword: string } & Credentials) => {
    const response = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (!response.ok) {
      throw new Error(
        await getServerError(response, "Не удалось зарегистрироваться. Попробуйте ещё раз."),
      );
    }

    const body: { user: AuthUser } = await response.json();
    setUser(body.user);
    setStatus("authenticated");
  }, []);

  const logout = useCallback(async () => {
    const response = await fetch("/api/auth/logout", { method: "POST" });
    if (!response.ok) {
      throw new Error(
        await getServerError(response, "Не удалось выйти. Попробуйте ещё раз."),
      );
    }

    setUser(null);
    setStatus("unauthenticated");
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({ user, status, register, login, logout, refresh }),
    [user, status, register, login, logout, refresh],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth должен использоваться внутри AuthProvider");
  }
  return context;
}
