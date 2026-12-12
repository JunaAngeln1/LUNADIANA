import { useEffect, useState } from "react";
import { ArrowRight } from "lucide-react";
import { config } from "../experience.config";
export function CinematicIntro({
  stage,
  onStart,
}: {
  stage: "intro" | "journey" | "reveal";
  onStart: () => void;
}) {
  const [second, setSecond] = useState(false);
  useEffect(() => {
    setSecond(false);
    const t = setTimeout(
      () => setSecond(true),
      stage === "journey"
        ? config.timing.journey / 2
        : stage === "reveal"
          ? config.timing.reveal / 2
          : 2800,
    );
    return () => clearTimeout(t);
  }, [stage]);
  const lines =
    stage === "intro"
      ? config.intro
      : stage === "journey"
        ? config.journey
        : config.reveal;
  return (
    <section className={`cinematic-copy cinematic-${stage}`} aria-live="polite">
      {stage === "intro" ? (
        <>
          <p className="eyebrow">HAY PROMESAS QUE MERECEN UN UNIVERSO</p>
          <h1>
            Te prometí
            <br />
            la <em>Luna.</em>
          </h1>
          <div className="intro-rule" />
          <p className="intro-question">{lines[0]}</p>
          <p className={`intro-second ${second ? "show" : ""}`}>{lines[1]}</p>
          <button className="primary-button intro-start" onClick={onStart}>
            Ven, quiero mostrarte algo <ArrowRight size={16} />
          </button>
          <span className="intro-footnote">
            UN PEQUEÑO INFINITO, SOLO PARA TI
          </span>
        </>
      ) : (
        <>
          <p className="eyebrow">
            {stage === "journey"
              ? "UN POCO MÁS ALLÁ DE LO POSIBLE"
              : "Y DE PRONTO, TODO TUVO SENTIDO"}
          </p>
          <h2 key={`${stage}-${second}`}>{lines[second ? 1 : 0]}</h2>
        </>
      )}
    </section>
  );
}
