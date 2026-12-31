import React, { act } from "react";
import { createRoot } from "react-dom/client";
import { MemoryRouter } from "react-router-dom";
import { beforeAll, afterAll, test, expect, vi } from "vitest";
import { pages } from "../data/pageMetadata.mjs";
import { works } from "../beyond/model";
import Site from "./Site";

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
// Route tests exercise the real page components. Browser checks cover rendering.
vi.mock("../chaos/engine", () => ({ mount: () => ({ destroy() {} }) }));
vi.mock("../nature/lab", () => ({ mount: () => ({ destroy() {} }) }));
vi.mock("../dimensions/scene", async (original) => ({
  ...(await original()), draw: () => [0, 0],
}));
vi.mock("../sound/paint", async (original) => ({
  ...(await original()), paint() {}, scope() {},
}));
beforeAll(() => {
  vi.stubGlobal("matchMedia", () => ({
    matches: true, addEventListener() {}, removeEventListener() {},
  }));
  vi.stubGlobal("IntersectionObserver", class {
    observe() {}
    disconnect() {}
  });
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue({ clearRect() {} });
});
afterAll(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});
const routes = Object.keys(pages);
test("each creation has a stable public page and a capture", () => {
  expect(works).toHaveLength(13);
  expect(works.map((p) => "/projects/" + p.id).sort()).toEqual(
    routes.filter((url) => url.startsWith("/projects/")).sort(),
  );
  for (const p of works) expect(p.screen).toBeTruthy();
});
test.each(routes)("professional destination %s", async (path) => {
  const node = document.createElement("div");
  const root = createRoot(node);
  await act(async () =>
    root.render(
      <MemoryRouter initialEntries={[path]}>
        <Site />
      </MemoryRouter>,
    ),
  );
  try {
    await act(async () => vi.dynamicImportSettled());
    expect(node.querySelectorAll("main h1")).toHaveLength(1);
    expect(node.textContent).not.toMatch(
      /hire me|build with me|Page not found/i,
    );
    expect(node.querySelector("nav").textContent).toContain(
      "Discuss Your Vision",
    );
    expect(node.querySelector("nav").textContent).toContain("Collaborate");
    expect(node.querySelector('nav a[href="/about"]').textContent).toBe(
      "Vision & Philosophy",
    );
    expect(node.textContent).not.toMatch(
      /My story and approach|Learning by making|What I learned/i,
    );
    if (path === "/experiments") {
      const links = [...node.querySelectorAll(".knownWorks a")];
      expect(links).toHaveLength(5);
      for (const link of links) expect(routes).toContain(link.pathname);
    }
    if (path.startsWith("/experiments/") && pages[path][0].includes("Beyond the Known"))
      expect(document.title).toContain(pages[path][0]);
    if (path === "/about") {
      expect(node.querySelector("h1").textContent).toBe(
        "The future is not something we wait for. It is something we create.",
      );
      expect(document.title).toContain("Vision & Philosophy");
    }
    if (path === "/projects") {
      expect(node.querySelector("h1").textContent).toBe("Crime Recordings");
      expect(node.querySelectorAll("#more a")).toHaveLength(12);
    }
    if (path === "/")
      expect(node.querySelectorAll(".emergence path")).toHaveLength(192);
  } finally {
    await act(async () => root.unmount());
  }
});
