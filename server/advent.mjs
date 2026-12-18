// This module belongs exclusively to the server. Never import it in src/.
// Temporary preview: set to false and redeploy to remove the button and bypass.
export const ADVENT_PREVIEW_ENABLED = false;
const entries = [
  ["2026-12-18", "message", "Algo bonito está por comenzar…", "Le pedí a la Luna que guardara unas sorpresas para ti. Faltan dos días para encender la primera estrella de este pequeño regalo hecho con cariño."],
  ["2026-12-19", "message", "Mañana brilla tu primera sorpresa", "Ya casi comienza. Dejé un poquito de ilusión escondido entre las estrellas. Mañana vuelve a este cielo: la primera sorpresa te estará esperando."],
  ["2026-12-20", "gift", "Un helado contigo", "Vale por un helado de tu sabor favorito y un ratito juntos. Tú eliges cuándo; yo pongo el antojo y la compañía."],
  ["2026-12-21", "gift", "Una invitación a KFC", "Vale por una comida en KFC. Tú traes el hambre y yo te invito a compartir algo rico."],
  ["2026-12-22", "gift", "Muchos besos para ti", "Vale por muchos besos, solo si quieres. Tú eliges cuándo y cuántos; yo los pongo con cariño."],
  ["2026-12-23", "gift", "Un Hot Wheels sorpresa", "Un pequeño auto para una gran sonrisa. Vale por un Hot Wheels elegido especialmente para ti. ¡El modelo será sorpresa!"],
  ["2026-12-24", "gift", "Una Nochebuena de chocolate", "Vale por chocolates para endulzar tu Navidad. Que esta Nochebuena te abrace bonito, incluso cuando solo pueda hacerlo con palabras."],
  ["2026-12-25", "gift", "Tu regalo sorpresa de Navidad", "La Luna hizo de Santa y guardó un regalo especial para ti. Vale por una sorpresa navideña: el secreto se descubre al recibirla. Feliz Navidad, con todo mi cariño."],
  ["2026-12-26", "gift", "Un mimo para Chimuela", "Vale por el aceite para Chimuela, el adecuado para que siga acompañándote en tus próximos caminos. Porque cuidar a tu compañera de aventuras también es una forma de quererte."],
  ["2026-12-27", "gift", "Chimuela, como una estrella", "Vale por una lavada para Chimuela. Para que vuelva a brillar bajo la Luna y esté lista para llevarte a muchas más aventuras."],
  ["2026-12-28", "gift", "Hoy cocino para ti", "Vale por prepararte tu comida favorita. Tú eliges el plato y el día; yo me encargo de cocinar con mucho cariño."],
  ["2026-12-29", "gift", "Película, snacks y nosotros", "Vale por una noche de películas con tus snacks favoritos. Tú eliges la película; yo preparo nuestro pequeño cine."],
  ["2026-12-30", "gift", "Un desayuno especial", "Vale por un desayuno rico, preparado o elegido con cariño para ti. Una mañana sin prisas también puede ser un regalo."],
  ["2026-12-31", "gift", "Un abrazo para terminar el año", "Vale por un abrazo largo, de esos que acompañan sin prisa, solo si te apetece. Para despedir el año o para cualquier día en que quieras uno. ¡Feliz Año Nuevo!"],
  ["2027-01-01", "gift", "Una salida especial, solo tú y yo", "El primer regalo del año es tiempo juntos. Vale por una salida especial planeada con cariño, solo para nosotros. Elegimos el día y hacemos de este comienzo un recuerdo bonito. Feliz Año Nuevo."],
].map(([date, kind, title, message]) => ({ id: date, date, kind, title, message }));

export function calendarResponse(id, now = new Date()) {
  const today = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Bogota", year: "numeric", month: "2-digit", day: "2-digit",
  }).format(now);
  if (id !== null) {
    const entry = entries.find((item) => item.id === id);
    if (!entry) return { status: 404, body: { error: "Esta estrella no existe." } };
    if (entry.date > today) return { status: 403, body: { error: "Esta sorpresa todavía está guardada bajo la Luna. Vuelve a partir de su fecha." } };
    return { status: 200, body: entry };
  }
  return {
    status: 200,
    body: { today, timeZone: "America/Bogota", entries: entries.map(({ id, date, kind }) => ({ id, date, kind, unlocked: date <= today })) },
  };
}

export default function handler(req, res) {
  res.setHeader("Cache-Control", "no-store, max-age=0");
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    res.statusCode = 405;
    res.end(JSON.stringify({ error: "Método no permitido." }));
    return;
  }
  const url = new URL(req.url, "http://localhost");
  const preview = ADVENT_PREVIEW_ENABLED && url.searchParams.get("preview") === "1";
  const result = calendarResponse(url.searchParams.get("id"), preview ? new Date("2027-01-02T12:00:00Z") : new Date());
  if (url.searchParams.get("id") === null) {
    result.body.previewAvailable = ADVENT_PREVIEW_ENABLED;
    result.body.preview = preview;
  }
  res.statusCode = result.status;
  res.end(JSON.stringify(result.body));
}
