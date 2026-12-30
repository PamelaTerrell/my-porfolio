import React, { act } from "react";
import { createRoot } from "react-dom/client";
import { expect, test } from "vitest";
import Studio from "./Studio";
import { portfolioProjects } from "../data/projects";

globalThis.IS_REACT_ACT_ENVIRONMENT = true;

test("studio keeps all projects discoverable and inquiry intents separate", () => {
  const el = document.createElement("div");
  const root = createRoot(el);
  act(() => root.render(<Studio />));
  const select = el.querySelector("select");
  expect([...select.options].map(o => o.text).sort()).toEqual(portfolioProjects.map(p => p.name).sort());
  for (const option of select.options) {
    act(() => {
      select.value = option.value;
      select.dispatchEvent(new Event("change", { bubbles: true }));
    });
    expect(el.querySelector(".screen img").getAttribute("src")).toBeTruthy();
    expect(el.querySelector(".bridge").textContent).toContain("→");
    expect(el.querySelector("[aria-live]").textContent).toContain(option.text);
  }
  expect(el.querySelector("#hire a").href).toContain("Project%20inquiry");
  expect(el.querySelector("#build a").href).toContain("Collaboration%20idea");
  act(() => root.unmount());
});
