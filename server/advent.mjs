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
  ["2026-12-26", "gift", "Un mimo para Chimuela", "Sigue cuidando de Chimuela, ella también te enseña a seguir adelante. Quererte en los detalles es algo que aprendí contigo, y eso no se borra."],
  ["2026-12-27", "gift", "Chimuela, como una estrella", "Para que Chimuela vuelva a brillar, como tú cada vez que lo intentas. No todo lo bueno se queda, pero todo lo bueno te acompaña."],
  ["2026-12-28", "gift", "Hoy cocino para ti", "Iba a ser la primera vez que cocinaba para ti: tu plato favorito, hecho con cariño. Quería que pasara… pero no funcionó."],
  ["2026-12-29", "gift", "Película, snacks y nosotros", "Iba a ser nuestra primera noche de película, con tus snacks y todo. Queríamos que pasara… pero no se pudo. Aun así, el cariño de lo que sí vivimos es real."],
  ["2026-12-30", "gift", "Un desayuno especial", "Que algún día despiertes sin prisa y con ganas. La verdad, quería que todo esto funcionara… pero no fue así. Te deseo lo mejor, sin nada guardado."],
  ["2026-12-31", "gift", "Un abrazo para terminar el año", "Un abrazo para cerrar el año con gratitud. Quería que funcionara y no pudo ser. Te deseo el mundo. Feliz Año Nuevo."],
  ["2027-01-01", "gift", "Una salida especial, solo tú y yo", "El primer día del año trae un nuevo comienzo, también para mí. Quise que fuera contigo y no se pudo. No me arrepiento de nada de lo que vivimos: solo queda la desilución de que no haya sido, y el cariño de lo bueno que sí hubo. Te deseo la felicidad completa. Feliz Año Nuevo."],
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
