import { describe, expect, it } from "vitest";
import { checkAnswer, makeQuestion, scoreFor } from "@/lib/games/math-sprint";

function sequence(values: number[]): () => number {
  let index = 0;
  return () => {
    const value = values[index % values.length];
    index += 1;
    return value;
  };
}

describe("math sprint", () => {
  it("builds addition, subtraction and multiplication questions", () => {
    const add = makeQuestion(sequence([0.1, 0.2, 0.3]));
    expect(add).toEqual({ a: 11, b: 16, operator: "+", answer: 27 });

    const sub = makeQuestion(sequence([0.5, 0.9, 0.1]));
    expect(sub.operator).toBe("−");
    expect(sub.a).toBeGreaterThanOrEqual(sub.b);
    expect(sub.answer).toBe(sub.a - sub.b);

    const mul = makeQuestion(sequence([0.9, 0.5, 0.5]));
    expect(mul).toEqual({ a: 6, b: 6, operator: "×", answer: 36 });
  });

  it("checks answers strictly", () => {
    const question = { a: 4, b: 6, operator: "+" as const, answer: 10 };
    expect(checkAnswer(question, 10)).toBe(true);
    expect(checkAnswer(question, 11)).toBe(false);
    expect(checkAnswer(question, Number.NaN)).toBe(false);
  });

  it("rewards streaks", () => {
    expect(scoreFor(0, 5)).toBe(0);
    expect(scoreFor(3, 1)).toBe(30);
    expect(scoreFor(3, 4)).toBe(36);
  });
});
