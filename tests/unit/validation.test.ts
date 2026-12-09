
import { describe, it, expect } from "vitest";
import {
  normalizeEmail,
  validateRegistration,
} from "@/app/lib/validation";

describe("normalizeEmail", () => {
  it("удаляет пробелы по краям и приводит email к нижнему регистру", () => {
    expect(normalizeEmail("  Student@Example.COM  ")).toBe(
      "student@example.com"
    );
  });
});

describe("validateRegistration", () => {
  it("принимает корректные данные регистрации", () => {
    const result = validateRegistration({
      name: "Анна",
      email: "  Student@Example.COM ",
      password: "password123",
      confirmPassword: "password123",
    });

    expect(result.errors).toEqual([]);
    expect(result.data).toEqual({
      name: "Анна",
      email: "student@example.com",
      password: "password123",
      confirmPassword: "password123",
    });
  });

  it("отклоняет пароль короче 8 символов", () => {
    const result = validateRegistration({
      name: "Анна",
      email: "anna@example.com",
      password: "1234567",
      confirmPassword: "1234567",
    });

    expect(result.data).toBeNull();
    expect(result.errors).toContain(
      "Пароль должен содержать не менее 8 символов"
    );
  });

  it("отклоняет несовпадающие пароли", () => {
    const result = validateRegistration({
      name: "Анна",
      email: "anna@example.com",
      password: "password123",
      confirmPassword: "password456",
    });

    expect(result.data).toBeNull();
    expect(result.errors).toContain("Пароли не совпадают");
  });
});
