import React,{act} from "react";
import {createRoot} from "react-dom/client";
import {test,expect} from "vitest";
import Innovation from "./Innovation";

globalThis.IS_REACT_ACT_ENVIRONMENT=true;
test.each(["executive","form","future"])("%s presents the founder and preserves work and contact paths",concept=>{
  const el=document.createElement("div");
  const root=createRoot(el);
  const meta=document.createElement("meta");
  meta.name="theme-color";
  document.head.appendChild(meta);
  try{
    act(()=>root.render(<Innovation concept={concept}/>));
    expect(el.textContent).toContain("Pamela J. Terrell");
    expect(el.textContent).toContain("Founder & Full-Stack Product Developer");
    expect(el.querySelector(".inPortrait").src).toContain("pamela-hero-portrait2.jpg");
    expect(el.querySelector(".flame img")).toBeTruthy();
    expect(el.querySelector(".inWork").getAttribute("href")).toBe("/quiet/work");
    expect(el.querySelector("main").textContent).not.toContain("Crime Recordings");
    const modal=el.querySelector("dialog");
    modal.showModal=()=>{};
    const buttons=el.querySelectorAll("nav button");
    act(()=>buttons[0].click());
    expect(modal.querySelector("a").href).toContain("Project%20inquiry");
    act(()=>buttons[1].click());
    expect(modal.querySelector("a").href).toContain("Collaboration%20idea");
  }finally{
    act(()=>root.unmount());
    meta.remove();
  }
});
