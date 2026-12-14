import { useRef, useState, useEffect } from "react";
import { ArrowUpRight, Check, Trash2, Send, Sparkles } from "lucide-react";
import { Modal } from "./Modal";
import { config } from "../experience.config";
import type { Wish } from "../lib/storage";
import { WISH_LIMIT, wishPositions } from "../lib/storage";
export function WishExperience({
  wish,
  wishes,
  slot,
  onSelect,
  onSave,
  onDelete,
  onClose,
}: {
  wish: Wish | null;
  wishes: Wish[];
  slot: number;
  onSelect: (slot: number) => void;
  onSave: (wish: Wish, animate: boolean) => boolean;
  onDelete: () => void;
  onClose: () => void;
}) {
  const [text, setText] = useState(wish?.content || ""),
    [error, setError] = useState(""),
    [sending, setSending] = useState(false),
    [confirmDelete, setConfirmDelete] = useState(false),
    [consent, setConsent] = useState(false);
  const abort = useRef<AbortController | null>(null);
  const drafts = useRef<Record<number, string>>({});
  useEffect(() => () => abort.current?.abort(), []);
  useEffect(() => {
    abort.current?.abort();
    setText(drafts.current[slot] ?? wish?.content ?? "");
    setError("");
    setConsent(false);
    setConfirmDelete(false);
    setSending(false);
  }, [slot, wish?.id]);
  function save() {
    if (!text.trim()) {
      setError("Escribe algo que te gustaría confiarle al universo.");
      return;
    }
    const next: Wish = {
      slot,
      id: wish?.id || crypto.randomUUID(),
      content: text.trim(),
      createdAt: wish?.createdAt || new Date().toISOString(),
      position: wish?.position || {
        x: wishPositions[slot].x,
        y: wishPositions[slot].y,
      },
      saved: true,
      shared: wish?.content === text.trim() ? wish.shared : false,
    };
    if (!onSave(next, true))
      setError(
        "Tu navegador no pudo guardar el deseo. Permite el almacenamiento local e inténtalo de nuevo.",
      );
  }
  async function share() {
    if (!wish || !consent || !config.sharingEndpoint) return;
    setSending(true);
    setError("");
    abort.current = new AbortController();
    try {
      const response = await fetch(config.sharingEndpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          message: wish.content,
          createdAt: wish.createdAt,
        }),
        signal: abort.current.signal,
      });
      if (!response.ok) throw new Error();
      if (!onSave({ ...wish, shared: true }, false))
        setError(
          "Se envió el deseo, pero no se pudo recordar el envío en este navegador.",
        );
    } catch (e) {
      if ((e as Error).name !== "AbortError")
        setError(
          "No se pudo enviar. Tu deseo sigue guardado aquí; puedes intentarlo de nuevo.",
        );
    } finally {
      setSending(false);
    }
  }
  return (
    <Modal title={config.wish.title} onClose={onClose} className="wish-modal">
      <span className="modal-symbol">
        <Sparkles size={26} strokeWidth={1} />
      </span>
      <p className="eyebrow">UN INSTANTE · UNA POSIBILIDAD</p>
      <h2>{wish ? "Tu deseo sigue brillando." : config.wish.title}</h2>
      <p className="modal-description">{config.wish.description}</p>
      <div className="wish-slots" role="group" aria-label="Tus siete deseos">
        {Array.from({ length: WISH_LIMIT }, (_, index) => {
          const saved = wishes.some((item) => item.slot === index);
          return (
            <button
              key={index}
              type="button"
              className={`wish-slot ${saved ? "saved" : ""}`}
              aria-label={
                saved ? `Abrir deseo ${index + 1}` : `Añadir deseo ${index + 1}`
              }
              aria-pressed={slot === index}
              disabled={sending}
              onClick={() => onSelect(index)}
            >
              <span aria-hidden="true">{saved ? "✦" : "+"}</span>
              <small>{index + 1}</small>
            </button>
          );
        })}
      </div>
      <p className="wish-counter">
        Deseo {slot + 1} de {WISH_LIMIT} · {wishes.length} guardados
      </p>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          save();
        }}
      >
        <label className="sr-only" htmlFor="wish">
          Tu deseo
        </label>
        <textarea
          id="wish"
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            drafts.current[slot] = e.target.value;
            setError("");
          }}
          placeholder={config.wish.placeholder}
          maxLength={3000}
          rows={4}
          autoFocus
        />
        <p className="privacy-note">
          Solo tú puedes leerlo. Se guarda en este navegador.
        </p>
        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}
        <button className="primary-button wide" type="submit">
          {wish
            ? "Guardar los cambios"
            : "Guardar mi deseo entre las estrellas"}
          <ArrowUpRight size={16} />
        </button>
      </form>
      {wish && (
        <div className="wish-options">
          <p className="wish-date">
            Guardado el{" "}
            {new Date(wish.createdAt).toLocaleDateString("es", {
              day: "numeric",
              month: "long",
              year: "numeric",
            })}
          </p>
          {config.sharingEndpoint && (
            <div className="share-section">
              {wish.shared ? (
                <p className="shared">
                  <Check size={14} /> Tu deseo ya fue compartido.
                </p>
              ) : (
                <>
                  <label className="consent">
                    <input
                      type="checkbox"
                      checked={consent}
                      onChange={(e) => setConsent(e.target.checked)}
                    />
                    Quiero que {config.author} pueda leer este deseo.
                  </label>
                  <button
                    className="text-button"
                    disabled={
                      !consent || sending || text.trim() !== wish.content
                    }
                    onClick={share}
                  >
                    <Send size={14} />
                    {sending ? "Enviando..." : "Compartir mi deseo contigo"}
                  </button>
                  {text.trim() !== wish.content && (
                    <small>Guarda tus cambios antes de compartir.</small>
                  )}
                </>
              )}
            </div>
          )}
          {confirmDelete ? (
            <div className="delete-confirm">
              <span>¿Eliminar este deseo de tu cielo?</span>
              <button className="text-button" onClick={onDelete}>
                Sí, eliminar
              </button>
              <button
                className="text-button"
                onClick={() => setConfirmDelete(false)}
              >
                Conservar
              </button>
            </div>
          ) : (
            <button
              className="text-button delete-button"
              onClick={() => setConfirmDelete(true)}
            >
              <Trash2 size={13} /> Dejar ir este deseo
            </button>
          )}
        </div>
      )}
    </Modal>
  );
}
