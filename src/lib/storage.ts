export type Progress = {
  intro: boolean;
  stars: number[];
  constellation: boolean;
  moon: boolean;
  letter: boolean;
  audio: boolean;
};
export type Wish = {
  slot: number;
  id: string;
  content: string;
  createdAt: string;
  position: { x: number; y: number };
  saved: boolean;
  shared: boolean;
};
export const WISH_LIMIT = 7;
export const wishPositions = [
  { x: 77, y: 27, mobileX: 80, mobileY: 32 },
  { x: 82, y: 36, mobileX: 88, mobileY: 25 },
  { x: 80, y: 46, mobileX: 78, mobileY: 13 },
  { x: 74, y: 53, mobileX: 55, mobileY: 12 },
  { x: 58, y: 55, mobileX: 22, mobileY: 16 },
  { x: 50, y: 43, mobileX: 11, mobileY: 33 },
  { x: 50, y: 23, mobileX: 31, mobileY: 42 },
];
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
export function loadWishes(): Wish[] {
  try {
    const stored = JSON.parse(localStorage.getItem("lunar_wish") || "null");
    // Read the original single wish without writing or discarding it during migration.
    const items =
      stored?.version === 2 && Array.isArray(stored.wishes)
        ? stored.wishes
        : stored
          ? [{ ...stored, slot: 0 }]
          : [];
    const result: Wish[] = [];
    for (const w of items) {
      if (
        !w ||
        typeof w.content !== "string" ||
        !w.content.trim() ||
        typeof w.id !== "string" ||
        typeof w.createdAt !== "string" ||
        !Number.isFinite(Date.parse(w.createdAt)) ||
        !Number.isInteger(w.slot) ||
        w.slot < 0 ||
        w.slot >= WISH_LIMIT ||
        result.some((item) => item.slot === w.slot || item.id === w.id)
      )
        continue;
      const position = wishPositions[w.slot];
      result.push({
        slot: w.slot,
        id: w.id,
        content: w.content,
        createdAt: w.createdAt,
        position: { x: position.x, y: position.y },
        saved: true,
        shared: w.shared === true,
      });
    }
    return result.sort((a, b) => a.slot - b.slot);
  } catch {
    return [];
  }
}
export function loadWish(): Wish | null {
  return loadWishes()[0] ?? null;
}
export function storeWishes(wishes: Wish[]): boolean {
  return store("lunar_wish", { version: 2, wishes });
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
    lunarDebug: () => { progress: Progress; wish: Wish | null; wishes: Wish[] };
  }
}
window.lunarDebug = () => ({
  progress: loadProgress(),
  wish: loadWish(),
  wishes: loadWishes(),
});
