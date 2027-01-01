import React, { act } from "react";
import { createRoot } from "react-dom/client";
import { expect, test, vi } from "vitest";
import { Laboratory } from "./Life";
import { create, snapshot } from "./model";
import { names } from "./config";

vi.mock("./paint", () => ({ paint: vi.fn() }));

test("settings have native labels and Reset discards unapplied sizes", async () => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      observe() {}
      disconnect() {}
    },
  );
  vi.stubGlobal("matchMedia", () => ({
    addEventListener() {},
    removeEventListener() {},
  }));
  vi.stubGlobal(
    "Worker",
    class {
      postMessage({ init }) {
        this.onmessage({ data: snapshot(create(init)) });
      }
      terminate() {}
    },
  );
  const context = vi
    .spyOn(HTMLCanvasElement.prototype, "getContext")
    .mockReturnValue({});
  const node = document.createElement("div");
  const root = createRoot(node);
  const click = (text) =>
    act(async () => {
      [...node.querySelectorAll("button")]
        .find((b) => b.textContent === text)
        .click();
    });
  try {
    await act(async () => root.render(<Laboratory />));
    await click("Explore");
    for (const name of names) {
      await click(name);
      const fields = node.querySelectorAll(
        ".lifeControls input, .lifeControls select",
      );
      expect(fields.length).toBeGreaterThan(0);
      for (const field of fields) expect(field.labels.length).toBe(1);
    }
    await click("Boids");
    const count = () => node.querySelector(".lifeControls input");
    await act(async () => {
      const setter = Object.getOwnPropertyDescriptor(
        HTMLInputElement.prototype,
        "value",
      ).set;
      setter.call(count(), "721");
      count().dispatchEvent(new Event("input", { bubbles: true }));
    });
    expect(node.textContent).toContain("Apply agents");
    await click("Reset");
    expect(count().value).toBe("720");
    expect(node.textContent).not.toContain("Apply agents");
  } finally {
    await act(async () => root.unmount());
    context.mockRestore();
    vi.unstubAllGlobals();
  }
});

test("the entrance offers all three pathways without starting a worker", async () => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  const Worker = vi.fn();
  vi.stubGlobal("Worker", Worker);
  const node = document.createElement("div");
  const root = createRoot(node);
  try {
    const { default: Exhibition } = await import("./Exhibition");
    await act(async () => root.render(<Exhibition index={null} />));
    expect(Worker).not.toHaveBeenCalled();
    expect(
      [...node.querySelectorAll(".lifePaths a")].map((a) => a.hash),
    ).toEqual(["#experience-1", "#conditions-v1=0.31415.2.0", "#research"]);
    expect(node.querySelector(".lifeThanks h2").textContent).toBe("For dogs and cats.");
    expect([...node.querySelectorAll(".lifeGiving a")].map(a => a.href)).toEqual([
      "https://bestfriends.org/foster",
      "https://bestfriends.org/volunteer",
      "https://bestfriends.org/donate",
    ]);
    expect(node.querySelector(".lifeThanks a").href).toBe(
      "https://bestfriends.org/",
    );
  } finally {
    await act(async () => root.unmount());
    vi.unstubAllGlobals();
  }
});
