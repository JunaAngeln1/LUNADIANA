import { useEffect, useRef } from "react";
import { config } from "../experience.config";
export function StarField({
  journey,
  reduced,
  quiet,
}: {
  journey: boolean;
  reduced: boolean;
  quiet: boolean;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  const state = useRef({ journey, reduced, quiet });
  state.current = { journey, reduced, quiet };
  useEffect(() => {
    const canvas = ref.current!,
      ctx = canvas.getContext("2d");
    if (!ctx) return;
    let width = 0,
      height = 0,
      frame = 0,
      tick = 0,
      last = 0;
    let pointer = { x: 0, y: 0 },
      smooth = { x: 0, y: 0 };
    const stars = Array.from({ length: config.starCount }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: Math.random() ** 3 * 1.7 + 0.25,
      phase: Math.random() * Math.PI * 2,
      speed: 0.2 + Math.random() * 0.6,
      depth: 0.2 + Math.random(),
    }));
    function resize() {
      width = innerWidth;
      height = innerHeight;
      const dpr = Math.min(devicePixelRatio, 1.5);
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    function move(e: PointerEvent) {
      pointer = {
        x: (e.clientX / width - 0.5) * 15,
        y: (e.clientY / height - 0.5) * 10,
      };
    }
    function draw(now: number) {
      frame = requestAnimationFrame(draw);
      if (now - last < 32) return;
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      const { journey: travel, reduced: reduce, quiet: slow } = state.current;
      if (!reduce) tick += dt * (slow ? 0.2 : 1) * config.animationIntensity;
      ctx!.clearRect(0, 0, width, height);
      smooth.x += ((reduce ? 0 : pointer.x) - smooth.x) * 0.035;
      smooth.y += ((reduce ? 0 : pointer.y) - smooth.y) * 0.035;
      const count = width < 600 ? Math.min(stars.length, 330) : stars.length;
      for (let i = 0; i < count; i++) {
        const s = stars[i];
        let x = s.x * width + smooth.x * s.depth,
          y = s.y * height + smooth.y * s.depth;
        if (travel && !reduce) {
          s.x += (s.x - 0.5) * dt * 0.13;
          s.y += (s.y - 0.48) * dt * 0.13;
          if (s.x < 0 || s.x > 1 || s.y < 0 || s.y > 1) {
            s.x = 0.5 + (Math.random() - 0.5) * 0.8;
            s.y = 0.48 + (Math.random() - 0.5) * 0.8;
          }
        }
        const alpha =
          0.25 + (0.5 + 0.5 * Math.sin(tick * s.speed + s.phase)) * 0.55;
        ctx!.fillStyle = `rgba(${i % 8 === 0 ? "207,193,174" : "196,215,245"},${alpha})`;
        ctx!.beginPath();
        ctx!.arc(x, y, s.r, 0, Math.PI * 2);
        ctx!.fill();
        if (s.r > 1.4) {
          const glow = ctx!.createRadialGradient(x, y, 0, x, y, s.r * 6);
          glow.addColorStop(0, `rgba(170,200,255,${alpha * 0.22})`);
          glow.addColorStop(1, "transparent");
          ctx!.fillStyle = glow;
          ctx!.fillRect(x - s.r * 6, y - s.r * 6, s.r * 12, s.r * 12);
        }
      }
      if (!reduce && tick % 19 > 16) {
        const p = ((tick % 19) - 16) / 3;
        const x = width * (0.78 - p * 0.42),
          y = height * (0.12 + p * 0.32);
        const grad = ctx!.createLinearGradient(x, y, x + 150, y - 90);
        grad.addColorStop(
          0,
          `rgba(220,235,255,${Math.sin(p * Math.PI) * 0.85})`,
        );
        grad.addColorStop(1, "transparent");
        ctx!.strokeStyle = grad;
        ctx!.lineWidth = 1.2;
        ctx!.beginPath();
        ctx!.moveTo(x, y);
        ctx!.lineTo(x + 150, y - 90);
        ctx!.stroke();
      }
    }
    function visibility() {
      cancelAnimationFrame(frame);
      if (!document.hidden) {
        last = performance.now();
        frame = requestAnimationFrame(draw);
      }
    }
    resize();
    frame = requestAnimationFrame(draw);
    addEventListener("resize", resize);
    addEventListener("pointermove", move);
    document.addEventListener("visibilitychange", visibility);
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener("resize", resize);
      removeEventListener("pointermove", move);
      document.removeEventListener("visibilitychange", visibility);
    };
  }, []);
  return <canvas ref={ref} className="starfield" aria-hidden="true" />;
}
