import { test, expect } from "@playwright/test";

test("each day has its own illustration, replay and a reduced-motion version", async ({ page }, testInfo) => {
  test.setTimeout(180000);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.getByRole("button", { name: "Ir a mi universo" }).click();
  await page.getByRole("button", { name: "Calendario lunar" }).click();
  await page.getByRole("button", { name: "Probar todas las cartas" }).click();
  await expect(page.locator(".advent-door:enabled")).toHaveCount(15);
  const scenes = new Set<string>();
  for (let i = 0; i < 15; i++) {
    await page.locator(".advent-door").nth(i).click();
    await expect(page.locator(".advent-art-stage svg")).toBeVisible();
    scenes.add(await page.locator(".advent-artwork").getAttribute("class") || "");
    await page.getByRole("button", { name: "Repetir la magia" }).click();
    const overflow = await page.locator(".advent-reveal").evaluate(el => el.scrollWidth > el.clientWidth);
    expect(overflow).toBeFalsy();
    await page.getByRole("button", { name: "Guardar esta estrella y volver" }).click();
  }
  expect(scenes.size).toBe(15);
  await page.locator(".advent-door").nth(7).click();
  await page.locator(".advent-artwork").screenshot({ path: `test-results/advent-art-${testInfo.project.name}.png` });
});

test("temporary preview opens every card without saving progress", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Ir a mi universo" }).click();
  await page.getByRole("button", { name: "Calendario lunar" }).click();
  await page.getByRole("button", { name: "Probar todas las cartas" }).click();
  await expect(page.locator(".advent-door:enabled")).toHaveCount(15);
  await page.getByRole("button", { name: /1 de enero: Abrir sorpresa/ }).click();
  await expect(page.getByRole("heading", { name: "Una salida especial, solo tú y yo" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Marcar como canjeado", exact: true })).toHaveCount(0);
  expect(await page.evaluate(() => localStorage.getItem("lunar_advent_2026"))).toBeNull();
  await page.getByRole("button", { name: "Salir del modo de pruebas" }).click();
  await expect(page.getByRole("heading", { name: "Una salida especial, solo tú y yo" })).toHaveCount(0);
  await expect(page.locator(".advent-door")).toHaveCount(15);
});

test("live API exposes dates without gift contents and rejects unknown dates", async ({ request }) => {
  const response = await request.get("/api/advent");
  expect(response.ok()).toBeTruthy();
  expect(response.headers()["cache-control"]).toContain("no-store");
  const data = await response.json();
  expect(data.entries).toHaveLength(15);
  expect(data.entries.every((entry: Record<string, unknown>) => !entry.title && !entry.message)).toBeTruthy();
  const unknown = await request.get("/api/advent?id=2027-01-02");
  expect(unknown.status()).toBe(404);
});

test("server date controls doors despite future device clock; opened coupons persist", async ({ page }, testInfo) => {
  await page.clock.setFixedTime(new Date("2030-01-01T12:00:00Z"));
  await page.route("**/api/advent*", async (route) => {
    const id = new URL(route.request().url()).searchParams.get("id");
    await route.fulfill({ json: id ? {
      id, kind: "gift", title: "Un helado contigo", message: "Tu sabor favorito bajo la Luna.",
    } : { entries: [
      { id: "2026-12-20", date: "2026-12-20", kind: "gift", unlocked: true },
      { id: "2026-12-25", date: "2026-12-25", kind: "gift", unlocked: false },
    ] } });
  });
  await page.goto("/");
  await page.getByRole("button", { name: "Ir a mi universo" }).click();
  await page.getByRole("button", { name: "Calendario lunar" }).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog.getByRole("button", { name: /25 de diciembre/ })).toBeDisabled();
  await dialog.getByRole("button", { name: /20 de diciembre/ }).click();
  await expect(dialog.getByRole("heading", { name: "Un helado contigo" })).toBeVisible();
  await dialog.getByRole("button", { name: "Marcar como canjeado", exact: true }).click();
  await page.screenshot({ path: `test-results/advent-${testInfo.project.name}.png` });
  await page.reload();
  await page.getByRole("button", { name: "Calendario lunar" }).click();
  await page.getByRole("button", { name: /Mis regalos/ }).click();
  await expect(dialog.locator(".advent-door")).toHaveCount(1);
  await expect(dialog.locator(".advent-door")).toContainText("Canjeado");
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Calendario lunar" })).toBeFocused();
});

test("connection failures keep surprises closed", async ({ page }) => {
  await page.route("**/api/advent*", (route) => route.abort());
  await page.goto("/");
  await page.getByRole("button", { name: "Ir a mi universo" }).click();
  await page.getByRole("button", { name: "Calendario lunar" }).click();
  await expect(page.getByRole("alert")).toContainText("No pudimos consultar");
  await expect(page.locator(".advent-door")).toHaveCount(0);
});
