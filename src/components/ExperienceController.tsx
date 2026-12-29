import { useCallback, useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import {
  ArrowUpRight,
  Volume2,
  VolumeX,
  RotateCcw,
  Mail,
  Sparkles,
  Orbit,
  X,
  MoveRight,
  Pause,
  Play,
  Gift,
  CalendarDays,
} from "lucide-react";
import { config } from "../experience.config";
import { audio } from "../lib/audio";
import {
  loadProgress,
  loadWishes,
  storeWishes,
  wishPositions,
  store,
} from "../lib/storage";
import type { Wish, Progress } from "../lib/storage";
import { UniverseScene } from "./UniverseScene";
import { CinematicIntro } from "./CinematicIntro";
import { Constellation } from "./Constellation";
import { WishExperience } from "./WishExperience";
import { FinalLetter } from "./FinalLetter";
import { AdventCalendar } from "./AdventCalendar";
import { SkyDateInvitation } from "./SkyDateInvitation";
type Stage = "intro" | "journey" | "reveal" | "explore";
const positions = [
  [15, 26],
  [31, 19],
  [45, 35],
  [87, 20],
  [89, 51],
  [24, 58],
  [48, 65],
];
export function ExperienceController() {
  const [progress, setProgress] = useState(loadProgress),
    [wishes, setWishes] = useState(loadWishes);
  const [wishSlot, setWishSlot] = useState(0);
  const wish = wishes.find((item) => item.slot === wishSlot) ?? null;
  const [stage, setStage] = useState<Stage>(() =>
    loadProgress().intro ? "explore" : "intro",
  );
  const [resources, setResources] = useState(0),
    [loading, setLoading] = useState(true);
  const [modal, setModal] = useState<"wish" | "letter" | "advent" | "sky-date" | null>(null),
    [message, setMessage] = useState<{ text: string; index?: number } | null>(
      null,
    );
  const [toast, setToast] = useState(""),
    [holding, setHolding] = useState(false),
    [automatic, setAutomatic] = useState(false),
    [approach, setApproach] = useState(progress.moon ? 1 : 0),
    [moonMoment, setMoonMoment] = useState(false),
    [wishFlight, setWishFlight] = useState<Wish | null>(null),
    [letterNotice, setLetterNotice] = useState(false),
    [letterSeen, setLetterSeen] = useState(false);
  const [systemReduced, setSystemReduced] = useState(
      () => matchMedia("(prefers-reduced-motion: reduce)").matches,
    ),
    [paused, setPaused] = useState(false);
  const reduced = systemReduced || paused;
  const activated = useRef(false),
    audioRequest = useRef(0),
    completed = useRef(progress.moon),
    toastTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const notify = useCallback((text: string) => {
    setToast(text);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(""), 6500);
  }, []);
  const update = useCallback(
    (patch: Partial<Progress>) => setProgress((p) => ({ ...p, ...patch })),
    [],
  );
  const enableAudio = useCallback(() => {
    const request = ++audioRequest.current;
    activated.current = true;
    void audio.set(true).then((playing) => {
      if (request !== audioRequest.current || document.hidden) return;
      if (!playing) {
        update({ audio: false });
        notify(
          "No se pudo activar el sonido. Toca el altavoz para reintentarlo y revisa el volumen multimedia del iPhone.",
        );
      }
    });
  }, [notify, update]);
  useEffect(() => {
    if (!store("lunar_progress", progress))
      notify(
        "Los recuerdos solo estarán disponibles durante esta visita: el almacenamiento está desactivado.",
      );
  }, [progress, notify]);
  useEffect(() => {
    let active = true,
      count = 0;
    const images = [
      config.assets.moonImage || config.assets.moonTexture,
      config.assets.moonFallback,
      config.assets.silhouette,
    ].map((src) => {
      const image = new Image();
      image.onload = image.onerror = () => {
        if (active) {
          count++;
          setResources(count / 3);
          if (count === 3) setLoading(false);
        }
      };
      image.src = src;
      return image;
    });
    const timeout = setTimeout(() => {
      if (active) setLoading(false);
    }, 10000);
    return () => {
      active = false;
      clearTimeout(timeout);
      images.forEach((i) => {
        i.onload = i.onerror = null;
      });
    };
  }, []);
  useEffect(() => {
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const change = () => setSystemReduced(media.matches);
    media.addEventListener("change", change);
    return () => media.removeEventListener("change", change);
  }, []);
  useEffect(() => {
    if (!loading && progress.intro)
      notify(
        `${config.welcome}${wishes.length ? " " + config.welcomeWish : ""}`,
      );
    return () => clearTimeout(toastTimer.current);
  }, [loading]);
  useEffect(() => {
    if (stage !== "journey" && stage !== "reveal") return;
    const timer = setTimeout(
      () => {
        if (stage === "journey") setStage("reveal");
        else {
          setStage("explore");
          update({ intro: true });
        }
      },
      stage === "journey" ? config.timing.journey : config.timing.reveal,
    );
    return () => clearTimeout(timer);
  }, [stage, update]);
  useEffect(() => {
    const activate = (event: Event) => {
      if (
        event.target instanceof Element &&
        event.target.closest(".audio-control")
      )
        return;
      if (
        event instanceof KeyboardEvent &&
        event.key !== "Enter" &&
        event.key !== " "
      )
        return;
      activated.current = true;
      if (progress.audio && audio.needsResume) enableAudio();
    };
    document.addEventListener("click", activate);
    document.addEventListener("keydown", activate);
    return () => {
      document.removeEventListener("click", activate);
      document.removeEventListener("keydown", activate);
    };
  }, [progress.audio, enableAudio]);
  useEffect(() => {
    const visibility = () => {
      document.documentElement.classList.toggle("page-hidden", document.hidden);
      if (document.hidden) {
        setHolding(false);
        setAutomatic(false);
        audioRequest.current++;
        void audio.set(false);
      } else if (activated.current && progress.audio) {
        notify(
          "Toca el cielo o el altavoz para volver a escuchar tu universo.",
        );
      }
    };
    document.addEventListener("visibilitychange", visibility);
    return () => document.removeEventListener("visibilitychange", visibility);
  }, [progress.audio, notify]);
  useEffect(
    () => () => {
      void audio.set(false);
    },
    [],
  );
  useEffect(() => {
    audio.intensity(approach);
  }, [approach]);
  useEffect(() => {
    if (modal) {
      setHolding(false);
      setAutomatic(false);
    }
  }, [modal]);
  useEffect(() => {
    if (stage !== "explore" || progress.moon) return;
    let frame = 0,
      last = performance.now();
    function step(now: number) {
      // Use elapsed time so Safari's reduced frame rate cannot turn a four-second
      // interaction into a much longer hold. Visibility changes cancel the hold.
      const delta = Math.max(0, now - last) / config.timing.hold;
      last = now;
      setApproach((p) =>
        Math.max(
          0,
          Math.min(1, p + (holding || automatic ? delta : -delta * 0.7)),
        ),
      );
      frame = requestAnimationFrame(step);
    }
    if (holding || automatic || approach > 0)
      frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [holding, automatic, stage, progress.moon, approach > 0]);
  useEffect(() => {
    if (approach < 1 || completed.current) return;
    completed.current = true;
    setHolding(false);
    setAutomatic(false);
    setMoonMoment(true);
    setMessage(null);
    update({ moon: true, letter: true });
    audio.chime();
  }, [approach, update]);
  useEffect(() => {
    if (!moonMoment) return;
    const timer = setTimeout(
      () => {
        setMoonMoment(false);
        setModal("letter");
      },
      reduced ? 1800 : 6500,
    );
    return () => clearTimeout(timer);
  }, [moonMoment, reduced]);
  useEffect(() => {
    if (!wishFlight) return;
    const timer = setTimeout(() => setWishFlight(null), 3000);
    return () => clearTimeout(timer);
  }, [wishFlight]);
  useEffect(() => {
    if (modal !== "letter") return;
    setLetterSeen(true);
    setLetterNotice(false);
  }, [modal]);
  useEffect(() => {
    if (stage !== "explore" || !progress.letter || letterSeen || modal) return;
    const show = setTimeout(() => setLetterNotice(true), 1500);
    const hide = setTimeout(() => setLetterNotice(false), 9500);
    return () => {
      clearTimeout(show);
      clearTimeout(hide);
    };
  }, [stage, progress.letter, letterSeen, modal]);
  function start() {
    activated.current = true;
    setStage("journey");
  }
  function skip() {
    setStage("explore");
    update({ intro: true });
  }
  function discover(index: number) {
    setMessage({ text: config.stars[index], index });
    setProgress((p) => ({ ...p, stars: [...new Set([...p.stars, index])] }));
    audio.chime();
  }
  function saveWish(next: Wish, animate: boolean) {
    const updated = [
      ...wishes.filter((item) => item.slot !== next.slot),
      next,
    ].sort((a, b) => a.slot - b.slot);
    if (!storeWishes(updated)) return false;
    setWishes(updated);
    if (animate) {
      setModal(null);
      setWishFlight(next);
      audio.chime();
      notify(`${config.wish.confirmation} ${config.wish.after}`);
    }
    return true;
  }
  function toggleAudio() {
    activated.current = true;
    const on = !progress.audio || audio.needsResume;
    if (on) enableAudio();
    else {
      audioRequest.current++;
      void audio.set(false);
    }
    update({ audio: on });
  }
  const exploring = stage === "explore",
    visible = stage === "reveal" || exploring;
  const style = {
    "--space": config.colors.space,
    "--midnight": config.colors.midnight,
    "--nebula": config.colors.nebula,
    "--lunar": config.colors.lunar,
    "--ivory": config.colors.text,
    "--gold": config.colors.gold,
  } as CSSProperties;
  return (
    <main
      style={style}
      className={`experience ${reduced ? "reduced-motion" : ""} ${loading ? "is-loading" : ""} stage-${stage}`}
    >
      <UniverseScene
        visible={visible}
        journey={stage === "journey"}
        reduced={reduced}
        progress={exploring ? approach : 0}
        quiet={!!modal}
        moonControl={
          exploring ? (
            <button
              className={`moon-target ${holding ? "holding" : ""}`}
              aria-label={
                progress.moon
                  ? "Abrir la carta de la Luna"
                  : "Mantén presionada la Luna para acercarla"
              }
              onPointerDown={(e) => {
                if (progress.moon) return;
                if (e.button !== 0) return;
                e.currentTarget.setPointerCapture(e.pointerId);
                setHolding(true);
                setMessage(null);
              }}
              onPointerUp={() => setHolding(false)}
              onPointerCancel={() => setHolding(false)}
              onLostPointerCapture={() => setHolding(false)}
              onClick={(e) => {
                if (progress.moon) setModal("letter");
                else if (e.detail === 0) setAutomatic(true);
              }}
            >
              <svg
                viewBox="0 0 100 100"
                className="hold-ring"
                aria-hidden="true"
              >
                <circle
                  cx="50"
                  cy="50"
                  r="48"
                  pathLength="100"
                  style={{
                    strokeDashoffset: 100 - approach * 100,
                    opacity: approach > 0 && !progress.moon ? 1 : 0,
                  }}
                />
              </svg>
              <span className="sr-only">{Math.round(approach * 100)} %</span>
            </button>
          ) : null
        }
      >
        {exploring && (
          <div className="interactive-sky">
            <button
              className="special-meteor"
              tabIndex={-1}
              aria-hidden="true"
              onClick={() => setModal("wish")}
            />
            {positions.slice(0, config.stars.length).map(([x, y], i) => (
              <button
                key={i}
                className={`interactive-star star-${i} ${progress.stars.includes(i) ? "discovered" : ""} ${message?.index === i ? "active" : ""}`}
                style={
                  {
                    left: `${x}%`,
                    top: `${y}%`,
                    "--delay": `${i * 0.7}s`,
                  } as CSSProperties
                }
                onClick={() => discover(i)}
                aria-label={`Descubrir estrella ${i + 1}${progress.stars.includes(i) ? ", ya descubierta" : ""}`}
              >
                <span className="star-cross" />
                <span className="star-caption">
                  {progress.stars.includes(i) ? "Un recuerdo" : "Descúbreme"}
                </span>
              </button>
            ))}
            <Constellation
              unlocked={progress.constellation}
              onClick={() => {
                update({ constellation: true });
                setMessage({ text: config.constellation });
                audio.chime();
              }}
            />
            {wishes.map((savedWish) => (
              <button
                key={savedWish.id}
                className={`wish-star ${wishFlight?.id === savedWish.id ? "arriving" : ""}`}
                style={
                  {
                    left: `${savedWish.position.x}%`,
                    top: `${savedWish.position.y}%`,
                    "--wish-mobile-x": `${wishPositions[savedWish.slot].mobileX}%`,
                    "--wish-mobile-y": `${wishPositions[savedWish.slot].mobileY}%`,
                  } as CSSProperties
                }
                onClick={() => {
                  setWishSlot(savedWish.slot);
                  setModal("wish");
                }}
                aria-label={
                  savedWish.slot === 0
                    ? "Leer o editar mi deseo"
                    : `Leer o editar mi deseo ${savedWish.slot + 1}`
                }
              >
                <span>✦</span>
                <span className="star-caption">
                  Tu deseo {savedWish.slot + 1}
                </span>
              </button>
            ))}
          </div>
        )}
      </UniverseScene>
      <header className="experience-header">
        <a
          className="wordmark"
          href="#"
          onClick={(e) => {
            e.preventDefault();
            if (exploring) notify(config.final);
          }}
          aria-label="Te prometí la Luna"
        >
          <span className="brand-moon" />
          <span>
            TE PROMETÍ <b>LA LUNA</b>
          </span>
        </a>
        <div className="header-right">
          <button className="sky-date-launch" aria-label="Nuestra cita con el cielo: 23 de diciembre, 5:30 p. m." onClick={(event) => { event.currentTarget.focus(); setMessage(null); setModal("sky-date"); }}>
            <CalendarDays size={16} aria-hidden="true" />
            <span><strong>23 DIC</strong><small>5:30 p. m.</small></span>
          </button>
          {exploring && <button className="advent-launch" aria-label="Calendario lunar" onClick={(event) => { event.currentTarget.focus(); setMessage(null); setModal("advent"); }}>
            <span className="advent-launch-icon" aria-hidden="true"><Gift size={25} strokeWidth={1.5} /></span>
            <span className="advent-launch-copy"><strong>Calendario lunar</strong><small>Hay sorpresas para ti</small></span>
            <Sparkles className="advent-launch-sparkle" size={18} aria-hidden="true" />
          </button>}
          <button
            className="icon-button audio-control"
            onClick={toggleAudio}
            aria-label={progress.audio ? "Desactivar sonido" : "Activar sonido"}
            aria-pressed={progress.audio}
          >
            {progress.audio ? <Volume2 size={18} /> : <VolumeX size={18} />}
          </button>
        </div>
      </header>
      {!loading && !exploring && (
        <>
          <CinematicIntro stage={stage} onStart={start} />
          <button className="skip-button text-button" onClick={skip}>
            Ir a mi universo <MoveRight size={14} />
          </button>
        </>
      )}
      {exploring && !moonMoment && (
        <>
          <section className="explore-copy">
            <p className="eyebrow">
              <span className="tiny-line" />
              {config.exploration.eyebrow}
            </p>
            <h1>
              {config.exploration.heading}
              <br />
              {config.exploration.secondLine}{" "}
              <em>{config.exploration.emphasis}</em>
            </h1>
            <p className="explore-description">{config.final}</p>
            <div className="explore-invitation">
              <span className="little-star">✧</span>
              <p>
                {config.exploration.invitation}
                <br />
                <span>{config.exploration.pace}</span>
              </p>
            </div>
          </section>
          <div className="moon-invitation">
            {progress.moon ? (
              <>
                <span className="moon-coordinate">TU LUNA · SIEMPRE AQUÍ</span>
                <button
                  className="text-button"
                  onClick={() => setModal("letter")}
                >
                  Una carta para ti <ArrowUpRight size={14} />
                </button>
              </>
            ) : (
              <>
                <span className="moon-coordinate">
                  384.400 KM · UN POQUITO MÁS CERCA
                </span>
                <p>{config.exploration.moonInvitation}</p>
                <button
                  className="text-button approach-button"
                  onClick={() => {
                    setAutomatic(!automatic);
                    setMessage(null);
                  }}
                >
                  {automatic ? "Pausar el acercamiento" : "Acercar la Luna"}
                  <ArrowUpRight size={14} />
                </button>
                <span className="hold-hint">o mantén presionada la Luna</span>
                {approach > 0 && (
                  <span className="sr-only" role="status">
                    Acercamiento: {Math.round(approach * 100)} %
                  </span>
                )}
              </>
            )}
          </div>
        </>
      )}
      {moonMoment && (
        <section className="moon-finale" aria-live="polite">
          <p>{config.moonEnd[0]}</p>
          <h2>{config.moonEnd[1]}</h2>
          <span>UNA PROMESA, A NUESTRA MANERA.</span>
        </section>
      )}
      {message && exploring && (
        <aside className="dedication" key={message.text} aria-live="polite">
          <button
            className="icon-button"
            aria-label="Cerrar dedicatoria"
            onClick={() => setMessage(null)}
          >
            <X size={16} />
          </button>
          <span className="eyebrow">
            {message.index !== undefined
              ? `ESTRELLA ${String(message.index + 1).padStart(2, "0")} · ALGO BONITO DE TI`
              : "ESCRITO EN LAS ESTRELLAS"}
          </span>
          <p>«{message.text}»</p>
          <span className="dedication-end">✧</span>
        </aside>
      )}
      {exploring && (
        <footer className="experience-footer">
          <div className="discovery-count">
            <Sparkles size={15} strokeWidth={1} />
            <span>
              <strong>{String(progress.stars.length).padStart(2, "0")}</strong>{" "}
              / {String(config.stars.length).padStart(2, "0")}{" "}
              <span className="desktop-label">ESTRELLAS DESCUBIERTAS</span>
            </span>
          </div>
          <button
            className="wish-invitation"
            onClick={() => {
              setMessage(null);
              setModal("wish");
            }}
          >
            <span className="shooting-icon">⟋</span>
            <span>
              {wishes.length
                ? `Tus deseos entre las estrellas (${wishes.length}/7)`
                : "Una estrella fugaz. Un deseo."}
            </span>
            <ArrowUpRight size={15} />
          </button>
          <div className="footer-controls">
            {progress.letter && (
              <button
                className={`icon-button${letterSeen ? "" : " unread"}`}
                aria-label="Volver a abrir la carta"
                onClick={() => setModal("letter")}
              >
                <Mail size={17} />
              </button>
            )}
            <button
              className="icon-button"
              aria-label={paused ? "Reanudar movimiento" : "Reducir movimiento"}
              aria-pressed={paused}
              onClick={() => setPaused(!paused)}
            >
              {paused ? <Play size={16} /> : <Pause size={16} />}
            </button>
            <button
              className="icon-button"
              aria-label="Volver a ver la introducción"
              onClick={() => {
                setStage("intro");
                setMessage(null);
                setHolding(false);
                setAutomatic(false);
              }}
            >
              <RotateCcw size={16} />
            </button>
          </div>
        </footer>
      )}
      {!exploring && (
        <div className="intro-signoff">
          HECHO CON TIEMPO, IMAGINACIÓN Y CARIÑO <span>— {config.author}</span>
        </div>
      )}
      {letterNotice && !modal && (
        <button
          className="message-notice"
          aria-live="polite"
          onClick={() => setModal("letter")}
        >
          <span className="notice-icon" aria-hidden="true">
            <Mail size={17} />
          </span>
          <span className="notice-copy">
            <strong>
              Nuevo mensaje
              <i className="notice-dot" aria-hidden="true" />
            </strong>
            <small>
              Una carta para ti · {config.author}
            </small>
          </span>
          <span className="notice-time">ahora</span>
        </button>
      )}
      {toast && (
        <div className="toast" role="status">
          <span>✧</span>
          {toast}
        </div>
      )}
      {wishFlight && (
        <div
          className="wish-flight"
          aria-hidden="true"
          style={
            {
              "--wish-end-x": `${wishFlight.position.x}%`,
              "--wish-end-y": `${wishFlight.position.y}%`,
              "--wish-mobile-x": `${wishPositions[wishFlight.slot].mobileX}%`,
              "--wish-mobile-y": `${wishPositions[wishFlight.slot].mobileY}%`,
            } as CSSProperties
          }
        >
          {Array.from({ length: 18 }, (_, i) => (
            <i key={i} style={{ "--i": i } as CSSProperties} />
          ))}
          <span>✦</span>
        </div>
      )}
      {modal === "wish" && (
        <WishExperience
          wish={wish}
          wishes={wishes}
          slot={wishSlot}
          onSelect={setWishSlot}
          onSave={saveWish}
          onDelete={() => {
            const remaining = wishes.filter((item) => item.slot !== wishSlot);
            if (storeWishes(remaining)) {
              setWishes(remaining);
              setModal(null);
              notify(
                "Tu deseo se ha ido. El cielo sigue abierto a otros nuevos.",
              );
            } else notify("No se pudo eliminar el deseo. Inténtalo de nuevo.");
          }}
          onClose={() => setModal(null)}
        />
      )}
      {modal === "advent" && <AdventCalendar onClose={() => setModal(null)} />}
      {modal === "sky-date" && <SkyDateInvitation onClose={() => setModal(null)} />}
      {modal === "letter" && (
        <FinalLetter
          onClose={() => {
            setModal(null);
            notify(config.final);
          }}
        />
      )}
      {loading && (
        <div className="loading-screen" role="status">
          <Orbit size={38} strokeWidth={0.7} />
          <p>Preparando un pequeño universo para ti...</p>
          <div className="loading-track">
            <span style={{ width: `${resources * 100}%` }} />
          </div>
          <small>{Math.round(resources * 100)} %</small>
        </div>
      )}
    </main>
  );
}
