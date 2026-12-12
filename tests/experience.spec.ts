import { test, expect } from "@playwright/test";

test("narrativa, descubrimientos, deseo persistente y carta accesible", async ({
  page,
}, testInfo) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/");
  await expect(
    page.getByRole("button", { name: "Ven, quiero mostrarte algo" }),
  ).toBeVisible();
  await page.screenshot({
    path: `test-results/intro-${testInfo.project.name}.png`,
  });
  await page
    .getByRole("button", { name: "Ven, quiero mostrarte algo" })
    .click();
  await expect(page.locator(".stage-journey")).toBeVisible();
  await expect(page.locator(".stage-reveal")).toBeVisible({ timeout: 10000 });
  await expect(
    page.getByRole("button", { name: "Acercar la Luna", exact: true }),
  ).toBeVisible({ timeout: 12000 });
  await page.locator(".explore-copy").evaluate(async (el) => {
    await Promise.all(el.getAnimations().map((a) => a.finished));
  });
  await page.screenshot({
    path: `test-results/universe-${testInfo.project.name}.png`,
  });
  await page
    .getByRole("button", { name: "Descubrir estrella 1", exact: true })
    .click();
  await expect(page.locator(".dedication")).toContainText(
    "Me gusta escuchar tu voz",
  );
  await page.getByRole("button", { name: "Cerrar dedicatoria" }).click();
  await page
    .getByRole("button", { name: "Descubrir tu constelación: D" })
    .click();
  await expect(page.locator(".constellation-button")).toHaveClass(/unlocked/);
  await page.getByRole("button", { name: "Cerrar dedicatoria" }).click();
  await page
    .getByRole("button", { name: "Una estrella fugaz. Un deseo." })
    .click();
  await expect(page.getByLabel("Tu deseo", { exact: true })).toBeFocused();
  await page
    .getByRole("button", { name: "Guardar mi deseo entre las estrellas" })
    .click();
  await expect(page.getByRole("alert")).toBeVisible();
  await page
    .getByLabel("Tu deseo", { exact: true })
    .fill("Volver a mirar la Luna juntos.");
  await page
    .getByRole("button", { name: "Guardar mi deseo entre las estrellas" })
    .click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(
    page.getByRole("button", { name: "Leer o editar mi deseo" }),
  ).toBeVisible();
  await page.reload();
  await expect(
    page.getByRole("button", { name: "Acercar la Luna", exact: true }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Leer o editar mi deseo" }).click();
  await expect(page.getByLabel("Tu deseo", { exact: true })).toHaveValue(
    "Volver a mirar la Luna juntos.",
  );
  await page
    .getByLabel("Tu deseo", { exact: true })
    .fill("Compartir más noches bonitas.");
  await page.getByRole("button", { name: "Guardar los cambios" }).click();
  await page
    .getByRole("button", { name: "Acercar la Luna", exact: true })
    .click();
  await expect(
    page.getByRole("dialog", { name: "Una carta para ti" }),
  ).toBeVisible({ timeout: 16000 });
  await expect(page.locator(".signature")).toContainText("Juan Ángel");
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Volver a abrir la carta" }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Leer o editar mi deseo" }).click();
  await expect(page.getByLabel("Tu deseo", { exact: true })).toHaveValue(
    "Compartir más noches bonitas.",
  );
  await page.getByRole("button", { name: "Dejar ir este deseo" }).click();
  await page.getByRole("button", { name: "Sí, eliminar" }).click();
  await expect(
    page.getByRole("button", { name: "Leer o editar mi deseo" }),
  ).toHaveCount(0);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  expect(errors).toEqual([]);
});

test("sin WebGL, movimiento reducido, cancelar presión y teclado", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (
      type: string,
      ...args: unknown[]
    ) {
      if (type.startsWith("webgl")) return null;
      return (original as Function).call(this, type, ...args);
    } as typeof original;
  });
  await page.goto("/");
  await page.getByRole("button", { name: "Ir a mi universo" }).click();
  await expect(page.locator(".moon-fallback img")).toBeVisible();
  const moon = page.getByRole("button", {
    name: "Mantén presionada la Luna para acercarla",
  });
  const box = (await moon.boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.waitForTimeout(500);
  await page.mouse.up();
  expect(
    await page.evaluate(
      () => JSON.parse(localStorage.getItem("lunar_progress")!).letter,
    ),
  ).toBe(false);
  await moon.focus();
  await page.keyboard.press("Enter");
  await expect(
    page.getByRole("dialog", { name: "Una carta para ti" }),
  ).toBeVisible({ timeout: 12000 });
  await page.keyboard.press("Escape");
  await page
    .getByRole("button", { name: "Volver a ver la introducción" })
    .click();
  await expect(
    page.getByRole("button", { name: "Ven, quiero mostrarte algo" }),
  ).toBeVisible();
  expect(
    await page.evaluate(
      () => JSON.parse(localStorage.getItem("lunar_progress")!).letter,
    ),
  ).toBe(true);
});
