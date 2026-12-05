export type Operator = "+" | "−" | "×";

export interface Question {
  a: number;
  b: number;
  operator: Operator;
  answer: number;
}

export function makeQuestion(rand: () => number = Math.random): Question {
  const roll = rand();
  if (roll < 0.4) {
    const a = 2 + Math.floor(rand() * 48);
    const b = 2 + Math.floor(rand() * 48);
    return { a, b, operator: "+", answer: a + b };
  }
  if (roll < 0.8) {
    const a = 10 + Math.floor(rand() * 80);
    const b = 2 + Math.floor(rand() * 9);
    const high = Math.max(a, b);
    const low = Math.min(a, b);
    return { a: high, b: low, operator: "−", answer: high - low };
  }
  const a = 2 + Math.floor(rand() * 8);
  const b = 2 + Math.floor(rand() * 8);
  return { a, b, operator: "×", answer: a * b };
}

export function checkAnswer(question: Question, value: number): boolean {
  return Number.isFinite(value) && value === question.answer;
}

export function scoreFor(correct: number, streak: number): number {
  if (correct <= 0) return 0;
  return correct * 10 + Math.max(0, streak - 1) * 2;
}
