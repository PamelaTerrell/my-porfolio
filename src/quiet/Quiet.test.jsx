import React,{act} from "react";
import {createRoot} from "react-dom/client";
import {expect,test} from "vitest";
import Quiet from "./Quiet";
import Destinations from "./Destinations";

globalThis.IS_REACT_ACT_ENVIRONMENT=true;
function check(view,inspect){
  const el=document.createElement("div");
  const root=createRoot(el);
  try{
    act(()=>root.render(view));
    inspect(el);
  }finally{act(()=>root.unmount());}
}
test("the introduction belongs to Pamela and keeps projects off the homepage",()=>{
  check(<Quiet/>,el=>{
    expect(el.querySelector("h1").textContent).toBe("Pamela J. Terrell");
    expect(el.querySelector(".likeness img").src).toContain("pamela-hero-portrait2.jpg");
    expect(el.querySelector(".primary").getAttribute("href")).toBe("/quiet/work");
    expect(el.textContent).not.toContain("Crime Recordings");
    act(()=>el.querySelector(".motion").click());
    expect(el.querySelector(".stopped")).toBeTruthy();
  });
});
test("the archive leads Work and every other project has its own link",()=>{
  check(<Destinations page="work"/>,el=>{
    expect(el.querySelector("h1").textContent).toBe("Crime Recordings");
    const links=[...el.querySelectorAll(".other a")].map(a=>a.href);
    expect(new Set(links).size).toBe(12);
    expect(el.querySelector(".carry").hash).toBe("#genesis/crime-recordings");
  });
});
