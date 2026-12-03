import type { PersonaCard, SaveV1 } from "./types";

/** 依 id 拿掉一張作品。找不到就原樣退回，不改順序。 */
export function removeWork(save: SaveV1, id: string): { save: SaveV1; removed: PersonaCard | null; index: number } {
  const index = save.works.findIndex((work) => work.id === id);
  if (index < 0) return { save, removed: null, index: -1 };
  const removed = save.works[index] ?? null;
  return {
    save: { ...save, works: save.works.filter((work) => work.id !== id) },
    removed,
    index,
  };
}

/** 插回原位置。同一個 id 還在書架上就原樣退回，不複製。 */
export function restoreWork(save: SaveV1, card: PersonaCard, index: number): SaveV1 {
  if (save.works.some((work) => work.id === card.id)) return save;
  const works = save.works.slice();
  const at = Math.max(0, Math.min(index, works.length));
  works.splice(at, 0, card);
  return { ...save, works };
}
