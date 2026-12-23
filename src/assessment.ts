export type Answers = {
  concept: number | null;
  firstConcept: number | null;
  input: string;
  unit: string;
  result: "number" | "unit" | "retry" | "pass" | null;
  firstNumeric: boolean | null;
};
export const emptyAnswers: Answers = {
  concept: null,
  firstConcept: null,
  input: "",
  unit: "",
  result: null,
  firstNumeric: null,
};
export function grade(
  input: string,
  unit: string,
  task: { unit: string; value: number; tolerance: number },
): Answers["result"] {
  const normalized = input.trim().replace(",", ".");
  if (
    !/^[+-]?(?:\d+(?:\.\d+)?|\.\d+)$/.test(normalized) ||
    !Number.isFinite(Number(normalized))
  )
    return "number";
  if (unit !== task.unit) return "unit";
  return Math.abs(Number(normalized) - task.value) <= task.tolerance + 1e-10
    ? "pass"
    : "retry";
}
export function score(a: Answers, correct: number) {
  return {
    first: Number(a.firstConcept === correct) + Number(a.firstNumeric === true),
    current: Number(a.concept === correct) + Number(a.result === "pass"),
    attempted: a.concept !== null && ["retry", "pass"].includes(a.result || ""),
  };
}
