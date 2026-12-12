import { useEffect, useRef, useState } from "react";
import { config } from "../experience.config";
const paths: Record<string, string> = {
  A: "M20 130L70 20L120 130M38 90H102",
  B: "M30 130V20H80L110 45L80 72H30M80 72L115 102L85 130H30",
  C: "M115 35L75 20L30 50V100L75 130L115 115",
  D: "M30 130V20H75L115 55V95L75 130Z",
  E: "M115 20H30V130H115M30 75H95",
  F: "M115 20H30V130M30 75H95",
  G: "M115 35L75 20L30 50V100L75 130L115 110V80H80",
  H: "M30 20V130M115 20V130M30 75H115",
  I: "M40 20H105M72 20V130M40 130H105",
  J: "M40 20H115V105L80 130L35 110",
  K: "M30 20V130M115 20L30 80L115 130",
  L: "M35 20V130H120",
  M: "M20 130V20L72 80L125 20V130",
  N: "M30 130V20L115 130V20",
  O: "M70 20L30 50V100L70 130L115 100V50Z",
  P: "M30 130V20H80L115 45L80 75H30",
  Q: "M70 20L30 50V100L70 130L115 100V50ZM80 95L130 140",
  R: "M30 130V20H80L115 45L80 75H30M75 75L120 130",
  S: "M115 35L75 20L30 50L110 100L75 130L30 115",
  T: "M20 20H125M72 20V130",
  U: "M30 20V105L72 130L115 105V20",
  V: "M20 20L72 130L125 20",
  W: "M15 20L40 130L72 70L105 130L135 20",
  X: "M25 20L120 130M120 20L25 130",
  Y: "M20 20L72 75L125 20M72 75V130",
  Z: "M25 20H120L25 130H120",
};
export function Constellation({
  unlocked,
  onClick,
}: {
  unlocked: boolean;
  onClick: () => void;
}) {
  const initial =
    config.initial
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toUpperCase()[0] || "L";
  const path = useRef<SVGPathElement>(null),
    [points, setPoints] = useState<{ x: number; y: number }[]>([]);
  useEffect(() => {
    const line = path.current!;
    const length = line.getTotalLength();
    setPoints(
      Array.from({ length: 7 }, (_, i) =>
        line.getPointAtLength((length * i) / 6),
      ),
    );
  }, [initial]);
  return (
    <button
      className={`constellation-button ${unlocked ? "unlocked" : ""}`}
      onClick={onClick}
      aria-label={`Descubrir tu constelación: ${initial}`}
    >
      <svg viewBox="0 0 150 155" aria-hidden="true">
        <path
          ref={path}
          className="constellation-path"
          d={paths[initial] || paths.L}
        />
        {points.map(({ x, y }, i) => (
          <circle key={i} cx={x} cy={y} r={i === 0 ? 2.7 : 1.8} />
        ))}
      </svg>
      <span>
        {unlocked
          ? `Una constelación para ${config.recipient}`
          : "Una constelación secreta"}
      </span>
    </button>
  );
}
