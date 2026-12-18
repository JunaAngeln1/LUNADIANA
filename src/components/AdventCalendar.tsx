import { useEffect, useRef, useState } from "react";
import { Check, Gift, LockKeyhole, Moon, Sparkles, TreePine } from "lucide-react";
import { Modal } from "./Modal";
import { AdventArtwork } from "./AdventArtwork";
import { store } from "../lib/storage";

type Entry = { id: string; date: string; kind: string; unlocked: boolean };
type Reveal = { id: string; title: string; message: string; kind: string };
type Memories = Record<string, "opened" | "redeemed">;
const storageKey = "lunar_advent_2026";
function loadMemories(): Memories {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(storageKey) || "{}");
    if (!value || typeof value !== "object" || Array.isArray(value)) return {};
    return Object.fromEntries(Object.entries(value).filter(([id, status]) =>
      /^202[67]-\d{2}-\d{2}$/.test(id) && (status === "opened" || status === "redeemed"),
    )) as Memories;
  } catch { return {}; }
}
const dateLabel = (date: string) => new Intl.DateTimeFormat("es-CO", {
  day: "numeric", month: "long", timeZone: "UTC",
}).format(new Date(`${date}T12:00:00Z`));

export function AdventCalendar({ onClose }: { onClose: () => void }) {
  const [entries, setEntries] = useState<Entry[]>([]);
  const [memories, setMemories] = useState(loadMemories);
  const [selected, setSelected] = useState<Reveal | null>(null);
  const [tab, setTab] = useState<"calendar" | "gifts">("calendar");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [storageError, setStorageError] = useState(false);
  const [retry, setRetry] = useState(0);
  const [previewAvailable, setPreviewAvailable] = useState(false);
  const [preview, setPreview] = useState(false);
  const revealRef = useRef<HTMLElement>(null);
  useEffect(() => {
    if (selected) {
      revealRef.current?.focus({ preventScroll: true });
      revealRef.current?.scrollIntoView({ block: "nearest" });
    }
  }, [selected]);
  useEffect(() => {
    const controller = new AbortController();
    async function refresh() {
      try {
        const response = await fetch(`/api/advent${preview ? "?preview=1" : ""}`, { cache: "no-store", signal: controller.signal });
        if (!response.ok) throw new Error();
        const data = await response.json();
        if (!Array.isArray(data.entries)) throw new Error();
        setEntries(data.entries);
        setPreviewAvailable(data.previewAvailable === true);
        setError("");
      } catch {
        if (!controller.signal.aborted) setError("No pudimos consultar la fecha del cielo. Revisa tu conexión y vuelve a intentarlo.");
      } finally { if (!controller.signal.aborted) setLoading(false); }
    }
    void refresh();
    const timer = setInterval(() => { void refresh(); }, 60000);
    const wake = () => { if (!document.hidden) void refresh(); };
    document.addEventListener("visibilitychange", wake);
    return () => { controller.abort(); clearInterval(timer); document.removeEventListener("visibilitychange", wake); };
  }, [retry, preview]);

  function remember(id: string, status: "opened" | "redeemed") {
    const next = { ...memories, [id]: status };
    setMemories(next);
    setStorageError(!store(storageKey, next));
  }
  async function open(entry: Entry) {
    if (!entry.unlocked || busy) return;
    setBusy(true);
    setError("");
    try {
      const response = await fetch(`/api/advent?id=${encodeURIComponent(entry.id)}${preview ? "&preview=1" : ""}`, { cache: "no-store" });
      if (!response.ok) throw new Error();
      const gift: Reveal = await response.json();
      if (typeof gift.title !== "string" || typeof gift.message !== "string") throw new Error();
      setSelected(gift);
      if (!preview && !memories[entry.id]) remember(entry.id, "opened");
    } catch { setError("No pudimos abrir esta estrella. Comprueba tu conexión y que ya haya llegado su fecha."); }
    finally { setBusy(false); }
  }
  const gifts = entries.filter((entry) => entry.kind === "gift" && entry.unlocked && memories[entry.id]);
  const visible = tab === "gifts" ? gifts : entries;
  return (
    <Modal title="Un diciembre bajo la Luna" onClose={onClose} className="advent-modal">
      <div className="advent-heading">
        <Moon className="modal-symbol" size={32} strokeWidth={1} />
        <p className="eyebrow">UN CIELO LLENO DE PEQUEÑAS SORPRESAS</p>
        <h2>Un diciembre <em>bajo la Luna</em></h2>
        <p className="modal-description">Trece regalos, momentos juntos y una nueva estrella para descubrir cada día.</p>
        <p className="advent-dates">20 DIC 2026 — 01 ENE 2027 · DOS ESTRELLAS DE ANTESALA</p>
      </div>
      {previewAvailable && <div className="advent-preview-controls">
        <button className="text-button" disabled={busy} aria-pressed={preview} onClick={() => {
          setPreview(!preview); setSelected(null); setTab("calendar"); setEntries([]); setLoading(true);
        }}><Sparkles size={18} />{preview ? "Salir del modo de pruebas" : "Probar todas las cartas"}</button>
        <p>{preview ? "MODO DE PRUEBAS · Todas las fechas abiertas. No se guardan aperturas ni canjes." : "Vista previa temporal: permite descubrir todos los mensajes y regalos."}</p>
      </div>}
      <div className="advent-tabs" aria-label="Vistas del calendario">
        <button className="text-button" aria-pressed={tab === "calendar"} onClick={() => { setTab("calendar"); setSelected(null); }}><Sparkles size={16} /> Mi calendario</button>
        <button className="text-button" aria-pressed={tab === "gifts"} onClick={() => { setTab("gifts"); setSelected(null); }}><Gift size={16} /> Mis regalos ({gifts.length}/13)</button>
      </div>
      {error && <p role="alert" className="advent-notice">{error} <button className="text-button" onClick={() => setRetry((value) => value + 1)}>Reintentar</button></p>}
      {storageError && <p role="status">No se pudo guardar tu progreso. Tus regalos estarán disponibles durante esta visita.</p>}
      {loading && <p role="status" className="advent-notice">Consultando nuestras estrellas…</p>}
      {selected && (
        <section ref={revealRef} tabIndex={-1} className={`advent-reveal ${selected.id === "2026-12-25" ? "christmas" : ""}`} aria-live="polite">
          <AdventArtwork key={selected.id} date={selected.id} />
          <p className="eyebrow">{dateLabel(selected.id)} · {selected.kind === "gift" ? "UN REGALO PARA TI" : "PALABRAS DESDE LA LUNA"}</p>
          <h3>{selected.title}</h3>
          <div className="advent-letter-divider" aria-hidden="true">✧</div>
          <p className="advent-letter-copy">{selected.message}</p>
          <p className="advent-letter-signature">Con cariño, bajo la misma Luna</p>
          {selected.kind === "gift" && <>
            <p className="advent-validity">Sin fecha de vencimiento. Lo disfrutamos cuando tú quieras.</p>
            {!preview && <button className="text-button" onClick={() => remember(selected.id, memories[selected.id] === "redeemed" ? "opened" : "redeemed")}>
              <Check size={16} /> {memories[selected.id] === "redeemed" ? "Canjeado · deshacer marca" : "Marcar como canjeado"}
            </button>}
          </>}
          <button className="text-button advent-back" onClick={() => setSelected(null)}>Guardar esta estrella y volver</button>
        </section>
      )}
      <div className="advent-grid" aria-busy={busy}>
        {visible.map((entry) => {
          const christmas = entry.id === "2026-12-25";
          const newYear = entry.id === "2027-01-01" || entry.id === "2026-12-31";
          const teaser = entry.id < "2026-12-20";
          const opened = !!memories[entry.id] && entry.unlocked;
          return <button key={entry.id} disabled={!entry.unlocked || busy}
            className={`advent-door ${christmas ? "christmas" : ""} ${newYear ? "new-year" : ""} ${opened ? "opened" : ""}`}
            aria-label={`${dateLabel(entry.date)}: ${entry.unlocked ? opened ? "Volver a abrir" : "Abrir sorpresa" : "Bloqueado hasta esta fecha"}`}
            onClick={() => void open(entry)}>
            <span className="advent-month">{entry.date.slice(5, 7) === "01" ? "ENERO" : "DICIEMBRE"}</span>
            <strong>{entry.date.slice(8)}</strong>
            {entry.unlocked ? christmas ? <TreePine size={20} /> : opened ? <Check size={20} /> : <Sparkles size={20} /> : <LockKeyhole size={17} />}
            <span className="advent-door-label">{christmas ? "Magia de Navidad" : newYear ? entry.id.endsWith("01") ? "Un nuevo comienzo" : "Deseos de Año Nuevo" : teaser ? "Ya casi comienza…" : "Una estrella para ti"}</span>
            <small>{entry.unlocked ? memories[entry.id] === "redeemed" ? "Canjeado" : opened ? "Volver a descubrir" : "Abrir mi estrella" : `Desde el ${dateLabel(entry.date)}`}</small>
          </button>;
        })}
      </div>
      {!loading && tab === "gifts" && gifts.length === 0 && <p className="advent-notice">Aquí guardaremos tus cupones cuando abras tus regalos. Cada uno será un momento bonito por vivir.</p>}
      <p className="advent-footnote">Cada estrella se abre desde su día, a medianoche de Colombia, y se queda para ti. Los regalos abiertos y las marcas de canje se guardan en este navegador.</p>
    </Modal>
  );
}
