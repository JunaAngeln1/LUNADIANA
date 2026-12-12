import { lazy, Suspense, useEffect, useRef, useState } from "react";
import type { CSSProperties, ReactNode } from "react";
import { StarField } from "./StarField";
import { config } from "../experience.config";
function MoonImage() {
  const [failed, setFailed] = useState(false);
  const custom = !failed ? config.assets.moonImage : "";
  return (
    <>
      <div className="moon-halo" />
      <div className={`moon-fallback ${custom ? "moon-photograph" : ""}`}>
        <img
          src={custom || config.assets.moonFallback}
          alt=""
          draggable={false}
          onError={(event) => {
            if (custom) setFailed(true);
            else event.currentTarget.style.visibility = "hidden";
          }}
        />
      </div>
    </>
  );
}
const Moon = lazy(() =>
  import("./Moon")
    .then((module) => ({ default: module.Moon }))
    .catch(() => ({ default: MoonImage })),
);
export function UniverseScene({
  visible,
  journey,
  reduced,
  progress,
  quiet,
  children,
  moonControl,
}: {
  visible: boolean;
  journey: boolean;
  reduced: boolean;
  progress: number;
  quiet: boolean;
  children: ReactNode;
  moonControl: ReactNode;
}) {
  const moonParallax = useRef<HTMLDivElement>(null);
  const motion = Math.max(0, Math.min(config.animationIntensity, 2));

  useEffect(() => {
    const element = moonParallax.current;
    if (!element) return;
    let frame = 0;
    const reset = () => {
      cancelAnimationFrame(frame);
      element.style.setProperty("--moon-x", "0px");
      element.style.setProperty("--moon-y", "0px");
    };
    reset();
    if (reduced || quiet || !visible || motion === 0) return;

    const move = (event: PointerEvent) => {
      if (document.hidden) return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const x = (event.clientX / innerWidth - 0.5) * 10 * motion;
        const y = (event.clientY / innerHeight - 0.5) * 6 * motion;
        element.style.setProperty("--moon-x", `${x}px`);
        element.style.setProperty("--moon-y", `${y}px`);
      });
    };
    const release = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") reset();
    };
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerup", release);
    window.addEventListener("pointercancel", reset);
    window.addEventListener("blur", reset);
    document.documentElement.addEventListener("pointerleave", reset);
    document.addEventListener("visibilitychange", reset);
    return () => {
      reset();
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", release);
      window.removeEventListener("pointercancel", reset);
      window.removeEventListener("blur", reset);
      document.documentElement.removeEventListener("pointerleave", reset);
      document.removeEventListener("visibilitychange", reset);
    };
  }, [reduced, quiet, visible, motion]);

  return (
    <div
      className={`universe ${visible ? "revealed" : ""} ${journey ? "traveling" : ""} ${quiet ? "quiet" : ""}`}
      style={{ "--approach": progress, "--moon-motion": motion } as CSSProperties}
    >
      <div className="nebula nebula-one" />
      <div className="nebula nebula-two" />
      <div className="galactic-dust" />
      <StarField journey={journey} reduced={reduced} quiet={quiet} />
      <svg
        className="distant-constellation"
        viewBox="0 0 240 150"
        aria-hidden="true"
      >
        <path d="M15 100L55 55L112 72L160 24L215 40M112 72L135 130" />
        {[
          [15, 100],
          [55, 55],
          [112, 72],
          [160, 24],
          [215, 40],
          [135, 130],
        ].map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r="2" />
        ))}
      </svg>
      <div className="moon-stage">
        <div className="moon-parallax" ref={moonParallax}>
          <div className="moon-float">
            {visible && (config.assets.moonImage ? <MoonImage /> : (
              <Suspense fallback={<MoonImage />}>
                <Moon reduced={reduced} />
              </Suspense>
            ))}
            {moonControl}
          </div>
        </div>
      </div>
      <div className="landscape" aria-hidden="true">
        <svg
          className="mountains"
          viewBox="0 0 1440 280"
          preserveAspectRatio="none"
        >
          <path
            fill="#101827"
            d="M0 160L100 118L180 140L295 72L385 130L500 95L650 152L780 113L900 150L1080 85L1200 140L1330 102L1440 145V280H0Z"
          />
          <path
            fill="#080d19"
            d="M0 180L150 155L290 185L450 147L600 194L750 162L925 188L1090 145L1240 175L1440 135V280H0Z"
          />
        </svg>
        <div className="lake" />
        <div className="moon-reflection" />
        <div className="mist" />
        <svg className="hill" viewBox="0 0 1440 140" preserveAspectRatio="none">
          <path
            d="M0 100Q180 90 350 105Q550 110 750 62Q900 30 1040 64Q1250 100 1440 75V140H0Z"
            fill="#03060c"
          />
        </svg>
        <img
          className="girl"
          src={config.assets.silhouette}
          alt="Una mujer de espaldas contempla la Luna"
          onError={(e) => {
            e.currentTarget.style.visibility = "hidden";
          }}
        />
        <svg
          className="grass"
          viewBox="0 0 1440 100"
          preserveAspectRatio="none"
        >
          {Array.from({ length: 95 }, (_, i) => {
            const x = (i * 157) % 1440,
              h = 8 + ((i * 13) % 35);
            return (
              <path
                key={i}
                d={`M${x} 100q${i % 2 ? 12 : -9} -${h / 2} ${i % 3 ? 6 : -12} -${h}`}
                stroke="#060a10"
                fill="none"
                strokeWidth="2"
              />
            );
          })}
        </svg>
      </div>
      <div className="vignette" />
      <div className="grain" />
      {children}
    </div>
  );
}
