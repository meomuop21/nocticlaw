import { test, expect } from "vitest";
import { grade, score, emptyAnswers } from "./assessment";
import { course, path, measured, examples, stageNames, drills } from "./course";
import { shot } from "./physics";
import { model } from "./model";
import { guide } from "./Teaching";
const vi = (s: string) => s,
  en = (_: string, s: string) => s;
test("Numerical marking handles locale, inclusive tolerance, invalid answers and wrong units", () => {
  const task = course(0, vi);
  for (const input of ["", "-", "NaN", "1/2", "0x18", "24 m", "24,1.2", "1e4"])
    expect(grade(input, "m", task)).toBe("number");
  for (const input of ["24", " 23,95 ", "24.05"])
    expect(grade(input, "m", task)).toBe("pass");
  expect(grade("24.06", "m", task)).toBe("retry");
  expect(grade("24", "cm", task)).toBe("unit");
});
test("Initial score and retries are distinct from navigation", () => {
  expect(score(emptyAnswers, 1)).toEqual({
    first: 0,
    current: 0,
    attempted: false,
  });
  expect(
    score({ ...emptyAnswers, firstConcept: 0, concept: 1, result: "unit" }, 1)
      .attempted,
  ).toBe(false);
  expect(
    score(
      {
        ...emptyAnswers,
        firstNumeric: false,
        firstConcept: 0,
        concept: 1,
        result: "pass",
      },
      1,
    ),
  ).toEqual({ first: 0, current: 2, attempted: true });
});
test.each([0, 1, 2])(
  "Lesson %i keeps choices, timing and assessment equivalent in both languages",
  (id) => {
    for (const l of [vi, en]) {
      const c = course(id, l);
      expect(stageNames(l)).toHaveLength(9);
      expect(c.reasons).toHaveLength(c.options.length);
      expect(c.feedback).toHaveLength(c.guesses.length);
      expect(
        grade(
          String([8 * 3, 1.5 * Math.sqrt(4), (10 * 20) / (20 - 10)][id]),
          ["m", "s", "cm"][id],
          c,
        ),
      ).toBe("pass");
      expect(c.correct).toBe(course(id, en).correct);
      for (const step of [...path(id, l, true), ...path(id, l, false)]) {
        expect(step.at).toBeGreaterThanOrEqual(0);
        expect(step.at).toBeLessThanOrEqual(1);
      }
    }
  },
);
test("Worked example results agree with physical measurements", () => {
  const flight = shot(20, 30, 10);
  expect(flight.u).toBeCloseTo(10);
  expect(flight.T).toBeCloseTo(2);
  expect(flight.H).toBeCloseTo(5);
  expect(measured(0, examples[0])).toBeCloseTo(34.64);
  expect(measured(1, examples[1])).toBeCloseTo(2.01);
  expect(measured(2, examples[2])).toBe(-2);
});
test("Predicted comparisons for every guided challenge match physical models", () => {
  const ratio = (id: number) =>
    drills(id, vi).map((d) => {
      const next = structuredClone(d.params);
      next[d.field] = d.target;
      const after = measured(id, next);
      return after === null ? null : after / measured(id, d.params)!;
    });
  const r = ratio(0);
  expect(r[0]).toBeCloseTo(4);
  expect(r[1]).toBeCloseTo(1);
  expect(r[2]).toBeCloseTo(9.81 / 1.62);
  expect(r[3]).toBeGreaterThan(1);
  expect(ratio(1)[0]).toBeCloseTo(2);
  expect(ratio(1)[1]).toBeGreaterThan(1);
  expect(ratio(2)[0]).toBeLessThan(0);
  expect(ratio(2)[1]).toBeNull();
});
test("Teacher distinguishes an elevated horizontal shot from a peak and from zero flight", () => {
  const explain = (angle: number, h: number) =>
    guide(model(0, 10, angle, 1.62, 0, 0, 0, h), 0, en, false);
  expect(explain(0, 5)).toContain("Horizontal launch");
  expect(explain(0, 0)).toContain("ground");
  expect(explain(90, 0)).toContain("vertical");
});
