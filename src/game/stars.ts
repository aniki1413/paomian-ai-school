import { chatReady, completeRules, rulesLookUneven, type ChatStats } from "./bot";
import type { DraftBot, WorkshopId } from "./types";

export function starsForQuiz(correct: number, total: number): 1 | 2 | 3 {
  if (total <= 0) return 3;
  const ratio = correct / total;
  if (ratio >= 0.999) return 3;
  if (ratio >= 0.6) return 2;
  return 1;
}

export function quizPoints(correct: number, stars: number) {
  return correct * 100 + stars * 80;
}

/** b1、b2、b5 做完就是 3 顆。b3、b4 看規則有沒有補洞、試聊有沒有兩種結果。 */
export function starsForWorkshop(id: WorkshopId, draft: DraftBot, chat?: ChatStats): 1 | 2 | 3 {
  if (id === "b1" || id === "b2" || id === "b5") return 3;
  if (id === "b3") {
    if (completeRules(draft).length < 5) return 1;
    return rulesLookUneven(draft) ? 2 : 3;
  }
  if (chat && chatReady(chat)) return 3;
  if ((chat?.sent ?? 0) >= 3) return 2;
  return 1;
}

export function workshopPoints(stars: number) {
  return stars * 100;
}
