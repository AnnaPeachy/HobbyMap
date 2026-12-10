
import { test, expect } from "@playwright/test";
import { loadEnvConfig } from "@next/env";
import { randomUUID } from "node:crypto";

// Загружаем переменные окружения проекта.
loadEnvConfig(process.cwd());

let testEmail = "";
let prisma: typeof import("../../app/lib/prisma").prisma;

test.describe("Сквозной сценарий регистрации и избранного", () => {
  test.beforeAll(async () => {
    // Создаём уникальный email для каждого запуска.
    testEmail = `e2e-${randomUUID()}@example.com`;

    // Подключаем существующий экземпляр Prisma.
    const prismaModule = await import("../../app/lib/prisma");
    prisma = prismaModule.prisma;
  });

  test.afterAll(async () => {
    // Удаляем только пользователя, созданного этим тестом.
    if (prisma && testEmail) {
      await prisma.user.deleteMany({
        where: {
          email: testEmail,
        },
      });

      await prisma.$disconnect();
    }
  });

  test("регистрация, добавление в избранное, обновление и выход", async ({
    page,
  }) => {
    const password = "HobbyMapE2E123!";

    // 1. Открываем регистрацию.
    await page.goto("/auth/register");

    // 2. Заполняем форму регистрации.
    await page.getByLabel("Имя", { exact: true }).fill("E2E User");
    await page.getByLabel("Email", { exact: true }).fill(testEmail);
    await page.getByLabel("Пароль", { exact: true }).fill(password);
    await page
      .getByLabel("Повторите пароль", { exact: true })
      .fill(password);

    // 3. Ожидаем ответ API регистрации.
    const registrationResponsePromise = page.waitForResponse(
      (response) =>
        response.url().includes("/api/auth/register") &&
        response.request().method() === "POST",
    );

    await page
      .getByRole("button", { name: "Создать учетную запись" })
      .click();

    const registrationResponse = await registrationResponsePromise;

    expect(registrationResponse.status()).toBe(201);

    // 4. Проверяем переход в галерею.
    await expect(page).toHaveURL(/\/gallery$/);

    await expect(
      page.getByRole("heading", {
        name: "Галерея мастер-классов",
      }),
    ).toBeVisible();

    // 5. Открываем мастер-класс.
    const workshop = page.getByRole("button", {
      name: /Керамическая чашка/,
    });

    await expect(workshop).toBeVisible();
    await workshop.click();

    const modal = page.getByRole("dialog");

    await expect(modal).toBeVisible();

    // 6. Добавляем мастер-класс в избранное.
    const addFavoriteButton = modal.getByRole("button", {
      name: "Добавить в избранное",
    });

    const favoriteResponsePromise = page.waitForResponse(
      (response) =>
        response.url().includes("/api/favorites/ceramics-cup") &&
        response.request().method() === "POST",
    );

    await addFavoriteButton.click();

    const favoriteResponse = await favoriteResponsePromise;

    expect(favoriteResponse.status()).toBe(201);

    // 7. Закрываем окно и перезагружаем страницу.
    await modal.getByRole("button", {
      name: "Закрыть окно",
    }).click();

    await page.reload();

    // 8. Повторно открываем мастер-класс.
    await expect(workshop).toBeVisible();
    await workshop.click();

    const updatedModal = page.getByRole("dialog");

    // Подтверждаем, что избранное сохранилось.
    await expect(
      updatedModal.getByRole("button", {
        name: "Убрать из избранного",
      }),
    ).toBeVisible();

    // 9. Закрываем модальное окно.
    await updatedModal.getByRole("button", {
      name: "Закрыть окно",
    }).click();

    // 10. Выполняем выход из аккаунта.
    await page.getByRole("button", {
      name: "Открыть меню",
    }).click();

    const menu = page.getByRole("dialog", {
      name: "Основное меню",
    });

    await expect(
      menu.getByText("Вы вошли как E2E User"),
    ).toBeVisible();

    const logoutResponsePromise = page.waitForResponse(
      (response) =>
        response.url().includes("/api/auth/logout") &&
        response.request().method() === "POST",
    );

    await menu.getByRole("button", {
      name: "Выйти",
    }).click();

    const logoutResponse = await logoutResponsePromise;

    expect(logoutResponse.status()).toBe(200);

    // Проверяем, что меню теперь отображает гостевой вариант.
    await page.getByRole("button", {
      name: "Открыть меню",
    }).click();

    await expect(
      page.getByRole("dialog", {
        name: "Основное меню",
      }).getByRole("link", {
        name: "Войти",
      }),
    ).toBeVisible();
  });
});
