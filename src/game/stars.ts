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
