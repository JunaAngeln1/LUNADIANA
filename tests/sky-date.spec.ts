import { test, expect } from "@playwright/test";
import { readFile } from "node:fs/promises";

test("invitación anticipada y calendario con hora de Colombia", async ({ page }) => {
  await page.clock.setFixedTime(new Date("2026-12-18T15:00:00Z"));
  await page.goto("/");
  const invitation = page.getByRole("button", { name: "Nuestra cita con el cielo: 23 de diciembre, 5:30 p. m." });
  await invitation.click();
  const dialog = page.getByRole("dialog", { name: "Nuestra cita con el cielo" });
  await expect(dialog).toContainText("la Luna decidió acercarse un poquito para ayudarme a cumplirla");
  await expect(dialog).toContainText("No hace falta que coincidamos a la misma hora");
  const download = page.waitForEvent("download");
  await page.getByRole("link", { name: "Recordármelo" }).click();
  const file = await download;
  const calendar = (await readFile((await file.path())!, "utf8")).replace(/\r\n /g, "");
  expect(calendar).toContain("DTSTART:20261223T223000Z");
  expect(calendar).toContain("DTEND:20261223T230000Z");
  expect(calendar).toContain("TRIGGER:-PT30M");
  expect(calendar).toContain("LOCATION:Santa Marta\\, Colombia");
  await page.keyboard.press("Escape");
  await expect(invitation).toBeFocused();
  await page.getByRole("button", { name: "Ir a mi universo" }).click();
  await invitation.click();
  await expect(dialog).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test("la dedicatoria permanece después de la cita sin crear avisos pasados", async ({ page }) => {
  await page.clock.setFixedTime(new Date("2026-12-24T15:00:00Z"));
  await page.goto("/");
  await page.getByRole("button", { name: "Nuestra cita con el cielo: 23 de diciembre, 5:30 p. m." }).click();
  await expect(page.getByRole("dialog")).toContainText("La Luna que construí para ti seguirá aquí");
  await expect(page.getByRole("link", { name: "Recordármelo" })).toHaveCount(0);
});
