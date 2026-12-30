import React,{act} from "react";
import {createRoot} from "react-dom/client";
import {expect,test} from "vitest";
import Signature from "./Signature";
import Work from "./Work";

globalThis.IS_REACT_ACT_ENVIRONMENT=true;
test("signature keeps the introduction and flagship separate",()=>{
  const el=document.createElement("div");
  const root=createRoot(el);
  const meta=document.createElement("meta");
  meta.name="theme-color";
  document.head.appendChild(meta);
  try{
    act(()=>root.render(<Signature/>));
    expect(el.querySelector(".sigAction").pathname).toBe("/signature/work");
    expect(el.querySelector(".inPortrait").src).toContain("pamela-hero-portrait2.jpg");
    expect(el.querySelector(".silica").getAttribute("aria-hidden")).toBe("true");
    expect(el.querySelector("main").textContent).not.toContain("Crime Recordings");
    act(()=>root.render(<Work/>));
    expect(el.querySelector("h1").textContent).toContain("Crime");
    expect(el.querySelector(".sigAction").href).toContain("crimerecordings.com");
    expect(new Set([...el.querySelectorAll("#more a")].map(a=>a.href)).size).toBe(12);
  }finally{
    act(()=>root.unmount());
    meta.remove();
  }
});
