export type Progress = {
  intro: boolean;
  stars: number[];
  constellation: boolean;
  moon: boolean;
  letter: boolean;
  audio: boolean;
};
export type Wish = {
  id: string;
  content: string;
  createdAt: string;
  position: { x: number; y: number };
  saved: boolean;
  shared: boolean;
};
export const emptyProgress: Progress = {
  intro: false,
  stars: [],
  constellation: false,
  moon: false,
  letter: false,
  audio: false,
};
export function loadProgress(): Progress {
  try {
    const p = JSON.parse(localStorage.getItem("lunar_progress") || "null");
    if (!p) return emptyProgress;
    return {
      intro: p.intro === true,
      stars: Array.isArray(p.stars)
        ? p.stars.filter(
            (s: unknown) =>
              Number.isInteger(s) && Number(s) >= 0 && Number(s) < 7,
          )
        : [],
      constellation: p.constellation === true,
      moon: p.moon === true,
      letter: p.letter === true,
      audio: p.audio === true,
    };
  } catch {
    return emptyProgress;
  }
}
export function loadWish(): Wish | null {
  try {
    const w = JSON.parse(localStorage.getItem("lunar_wish") || "null");
    return w &&
      typeof w.content === "string" &&
      typeof w.id === "string" &&
      typeof w.createdAt === "string" &&
      Number.isFinite(w.position?.x) &&
      Number.isFinite(w.position?.y)
      ? w
      : null;
  } catch {
    return null;
  }
}
export function store(key: string, value: unknown): boolean {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}
declare global {
  interface Window {
    lunarDebug: () => { progress: Progress; wish: Wish | null };
  }
}
window.lunarDebug = () => ({ progress: loadProgress(), wish: loadWish() });
