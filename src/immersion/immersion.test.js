import { it, expect } from "vitest";
import { paths, view } from "./geometry";
import { transform } from "../dimensions/geometry";
import home from "./home.html?raw";

it("offers both destinations without starting the renderer", () => {
  const template = document.createElement("template");
  template.innerHTML = home;
  const root = template.content;
  expect(root.querySelector("h1").textContent.trim()).toBe("Pamela J. Terrell");
  expect(
    Array.from(root.querySelectorAll("a"), (a) => [
      a.textContent,
      a.getAttribute("href"),
    ]),
  ).toEqual([
    ["Enter the Exhibition", "/experiments#beyond-the-known"],
    ["Explore My Work", "/projects"],
  ]);
  expect(root.querySelector("figure").getAttribute("aria-label")).toContain(
    "600-cell",
  );
  expect(root.querySelector("button").hidden).toBe(true);
});

it("retains the edge and joint counts of the two regular duals", () => {
  const lines = paths();
  expect(
    [0.12, 0.92, 2, 3].map((ink) => lines.filter((l) => l.ink === ink).length),
  ).toEqual([1200, 720, 600, 120]);
});

it("preserves radii and finite projections over a full ZW turn", () => {
  const lines = paths();
  let deviation = 0;
  for (let seconds = 0; seconds <= 375; seconds += 7.5) {
    const v = view(seconds * 0.48, seconds % 2 ? 0.46 : 1.6, lines);
    for (const {
      ink,
      points: [p],
    } of lines) {
      if (ink < 1) continue;
      const a = transform(v.rot, p);
      deviation = Math.max(deviation, Math.abs(1 - Math.hypot(...a)));
      if (v.d - a[3] < 0.06999 || !v.project(p).every(Number.isFinite))
        throw Error("Invalid projection");
    }
    expect(v.k).toBeGreaterThan(0);
  }
  expect(deviation).toBeLessThan(1e-12);
});
