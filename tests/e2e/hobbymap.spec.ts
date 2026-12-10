import "dotenv/config";

import { randomUUID } from "node:crypto";
import { PrismaClient } from "@prisma/client";
import { expect, test } from "@playwright/test";

const prisma = new PrismaClient();
let createdTestEmail: string | undefined;

test.describe("HobbyMap — E2E", () => {
  test.afterEach(async () => {
    if (!createdTestEmail) return;

    // Удаляем только пользователя, созданного этим тестом; связанные записи
    // FavoriteWorkshop удаляются каскадно по схеме БД.
    await prisma.user.deleteMany({ where: { email: createdTestEmail } });
    createdTestEmail = undefined;
  });

  test.afterAll(async () => {
    await prisma.$disconnect();
  });

  test("гость может открыть галерею и перейти ко входу", async ({ page }) => {
    const workshopsResponse = page.waitForResponse((response) =>
      response.url().endsWith("/api/workshops") &&
      response.request().method() === "GET",
    );

    await page.goto("/gallery");

    await expect(
      page.getByRole("heading", { name: "Галерея мастер-классов", exact: true }),
    ).toBeVisible();

    const workshopListResponse = await workshopsResponse;
    expect(workshopListResponse.status()).toBe(200);
    const workshopList = await workshopListResponse.json();
    expect(workshopList.workshops).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ id: "ceramics-cup" }),
      ]),
    );

    const workshop = page
      .getByRole("button")
      .filter({
        has: page.getByRole("heading", {
          name: "Керамическая чашка",
          exact: true,
        }),
      });

    await expect(workshop).toBeVisible();
    await workshop.click();

    const modal = page.getByRole("dialog", {
      name: "Керамическая чашка",
      exact: true,
    });

    await expect(modal).toBeVisible();
    await expect(
      modal.getByText("Войдите, чтобы добавлять мастер-классы в избранное.", {
        exact: true,
      }),
    ).toBeVisible();

    await modal.getByRole("link", { name: "Войти", exact: true }).click();

    await expect(page).toHaveURL(/\/auth\/login$/);
    await expect(page.getByRole("heading", { name: "Вход", exact: true })).toBeVisible();
  });

  test("пользователь регистрируется и работает с избранным", async ({ page }) => {
    const email = `e2e-${randomUUID()}@example.test`;
    const password = "HobbyMapE2E123!";

    await page.goto("/auth/register");
    await page.getByRole("textbox", { name: "Имя", exact: true }).fill("E2E Test");
    await page.getByRole("textbox", { name: "Email", exact: true }).fill(email);
    await page.getByLabel("Пароль", { exact: true }).fill(password);
    await page.getByLabel("Повторите пароль", { exact: true }).fill(password);

    const registerResponse = page.waitForResponse((response) =>
      response.url().endsWith("/api/auth/register") &&
      response.request().method() === "POST",
    );
    const workshopsResponse = page.waitForResponse((response) =>
      response.url().endsWith("/api/workshops") &&
      response.request().method() === "GET",
    );

    await page
      .getByRole("button", { name: "Создать учетную запись", exact: true })
      .click();

    expect((await registerResponse).status()).toBe(201);
    // Удаляем запись только после подтверждённого создания этой тестовой учётки.
    createdTestEmail = email;
    await expect(page).toHaveURL(/\/gallery$/);
    expect((await workshopsResponse).status()).toBe(200);

    const workshop = page
      .getByRole("button")
      .filter({
        has: page.getByRole("heading", {
          name: "Керамическая чашка",
          exact: true,
        }),
      });
    await expect(workshop).toBeVisible();

    await workshop.click();
    let modal = page.getByRole("dialog", {
      name: "Керамическая чашка",
      exact: true,
    });
    await expect(modal).toBeVisible();

    const addFavorite = modal.getByRole("button", {
      name: "Добавить в избранное",
      exact: true,
    });
    const addResponse = page.waitForResponse((response) =>
      response.url().endsWith("/api/favorites/ceramics-cup") &&
      response.request().method() === "POST",
    );

    await addFavorite.click();
    expect((await addResponse).status()).toBe(201);
    await expect(
      modal.getByRole("button", { name: "Убрать из избранного", exact: true }),
    ).toBeVisible();

    // Проверяем серверное состояние после новой загрузки API и страницы.
    await page.reload();
    await expect(workshop).toBeVisible();
    await workshop.click();
    modal = page.getByRole("dialog", {
      name: "Керамическая чашка",
      exact: true,
    });
    const removeFavorite = modal.getByRole("button", {
      name: "Убрать из избранного",
      exact: true,
    });
    await expect(removeFavorite).toBeVisible();

    const deleteResponse = page.waitForResponse((response) =>
      response.url().endsWith("/api/favorites/ceramics-cup") &&
      response.request().method() === "DELETE",
    );

    await removeFavorite.click();
    expect((await deleteResponse).status()).toBe(200);
    await expect(
      modal.getByRole("button", { name: "Добавить в избранное", exact: true }),
    ).toBeVisible();

    // Диалог перекрывает панель меню, поэтому закрываем его перед выходом.
    await modal.getByRole("button", { name: "Закрыть окно", exact: true }).click();

    await page.getByRole("button", { name: "Открыть меню", exact: true }).click();
    const menu = page.getByRole("dialog", {
      name: "Основное меню",
      exact: true,
    });
    await expect(menu.getByText("Вы вошли как E2E Test", { exact: true })).toBeVisible();

    const logoutResponse = page.waitForResponse((response) =>
      response.url().endsWith("/api/auth/logout") &&
      response.request().method() === "POST",
    );

    await menu.getByRole("button", { name: "Выйти", exact: true }).click();
    expect((await logoutResponse).status()).toBe(200);
    await expect(menu).toBeHidden();

    await page.getByRole("button", { name: "Открыть меню", exact: true }).click();
    const guestMenu = page.getByRole("dialog", {
      name: "Основное меню",
      exact: true,
    });
    await expect(
      guestMenu.getByRole("link", { name: "Войти", exact: true }),
    ).toBeVisible();
  });
});
