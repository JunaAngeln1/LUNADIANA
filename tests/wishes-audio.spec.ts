import { test, expect } from "@playwright/test";

test("conserva el deseo antiguo y permite seis deseos más independientes", async ({
  page,
}) => {
  await page.addInitScript(() => {
    if (!localStorage.getItem("migration_test")) {
      localStorage.setItem("migration_test", "done");
      localStorage.setItem(
        "lunar_wish",
        JSON.stringify({
          id: "original",
          content: "Nuestro primer deseo",
          createdAt: "2026-12-01T12:00:00.000Z",
          position: { x: 77, y: 27 },
          saved: true,
          shared: true,
        }),
      );
      localStorage.setItem("lunar_progress", JSON.stringify({ intro: true }));
    }
  });
  await page.goto("/");
  await page
    .getByRole("button", { name: "Leer o editar mi deseo", exact: true })
    .click();
  await expect(page.getByLabel("Tu deseo", { exact: true })).toHaveValue(
    "Nuestro primer deseo",
  );
  for (let n = 2; n <= 7; n++) {
    await page
      .getByRole("button", { name: `Añadir deseo ${n}`, exact: true })
      .click();
    await page.getByLabel("Tu deseo", { exact: true }).fill(`Deseo nuevo ${n}`);
    await page
      .getByRole("button", { name: "Guardar mi deseo entre las estrellas" })
      .click();
    await page
      .getByRole("button", { name: /Tus deseos entre las estrellas/ })
      .click();
  }
  await expect(page.locator(".wish-slot.saved")).toHaveCount(7);
  await page.keyboard.press("Escape");
  await page.reload();
  await expect(page.locator(".wish-star")).toHaveCount(7);
  const saved = await page.evaluate(() => window.lunarDebug().wishes);
  expect(saved).toHaveLength(7);
  expect(saved[0]).toMatchObject({
    id: "original",
    content: "Nuestro primer deseo",
    shared: true,
  });
  expect(new Set(saved.map((w) => w.id)).size).toBe(7);
  const boxes = await page.locator(".wish-star").evaluateAll((elements) =>
    elements.map((el) => {
      const r = el.getBoundingClientRect();
      return `${Math.round(r.x)},${Math.round(r.y)}`;
    }),
  );
  expect(new Set(boxes).size).toBe(7);
  await page
    .getByRole("button", { name: "Leer o editar mi deseo 4", exact: true })
    .click();
  await page
    .getByLabel("Tu deseo", { exact: true })
    .fill("Cuarto deseo editado");
  await page.getByRole("button", { name: "Guardar los cambios" }).click();
  await page
    .getByRole("button", { name: "Leer o editar mi deseo 2", exact: true })
    .click();
  await page.getByRole("button", { name: "Dejar ir este deseo" }).click();
  await page.getByRole("button", { name: "Sí, eliminar" }).click();
  await page.reload();
  await expect(page.locator(".wish-star")).toHaveCount(6);
  const remaining = await page.evaluate(() => window.lunarDebug().wishes);
  expect(remaining.find((w) => w.slot === 1)).toBeUndefined();
  expect(remaining.find((w) => w.slot === 3)?.content).toBe(
    "Cuarto deseo editado",
  );
  expect(remaining[0].id).toBe("original");
});

test("audio activado por gesto, error recuperable y contexto suspendido", async ({
  page,
}) => {
  await page.addInitScript(() => {
    const state = window as typeof window & {
      audioTest?: {
        track?: HTMLMediaElement;
        calls: number;
        gestures: boolean[];
      };
    };
    state.audioTest = { calls: 0, gestures: [] };
    const play = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function () {
      const diagnostics = state.audioTest!;
      diagnostics.calls++;
      diagnostics.track = this;
      diagnostics.gestures.push(navigator.userActivation.isActive);
      if (diagnostics.calls === 1)
        return Promise.reject(
          new DOMException("Gesture blocked", "NotAllowedError"),
        );
      return play.call(this);
    };
    // A stalled Web Audio resume must not block the native media audio path.
    if (window.AudioContext)
      AudioContext.prototype.resume = () => new Promise(() => {});
  });
  await page.goto("/");
  await expect(
    page.getByRole("button", { name: "Ven, quiero mostrarte algo" }),
  ).toBeVisible();
  expect(await page.evaluate(() => (window as any).audioTest.calls)).toBe(0);
  await page
    .getByRole("button", { name: "Activar sonido", exact: true })
    .click();
  await expect(page.getByRole("status")).toContainText(
    "No se pudo activar el sonido",
  );
  await page
    .getByRole("button", { name: "Activar sonido", exact: true })
    .click();
  await expect
    .poll(() =>
      page.evaluate(() => (window as any).audioTest.track?.currentTime ?? 0),
    )
    .toBeGreaterThan(0);
  expect(await page.evaluate(() => (window as any).audioTest.gestures)).toEqual(
    [true, true],
  );
  await page
    .getByRole("button", { name: "Desactivar sonido", exact: true })
    .click();
  expect(
    await page.evaluate(() => (window as any).audioTest.track.paused),
  ).toBe(true);
  await expect(
    page.getByRole("button", { name: "Activar sonido", exact: true }),
  ).toBeVisible();
});
