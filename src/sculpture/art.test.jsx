import React from "react";
import {renderToStaticMarkup} from "react-dom/server";
import {test,expect} from "vitest";
import Emergence,{section} from "./Emergence";
import {generate} from "./geometry";

test("Emergence preserves 192 unique, closed curves and accessible image text",()=>{
  const el=document.createElement("div");
  el.innerHTML=renderToStaticMarkup(<Emergence/>);
  const curves=Array.from(el.querySelectorAll("path"),p=>p.getAttribute("d"));
  expect(curves).toEqual(Array.from({length:192},(_,i)=>section(i)));
  expect(new Set(curves).size).toBe(192);
  expect(curves.every(d=>d.endsWith("Z")&&!d.includes("NaN"))).toBe(true);
  expect(el.querySelector('[role="img"]').getAttribute("aria-label")).toContain("Emergence");
});
test.each([1,2,3])("study %i fits inside the viewBox",i=>{
  const lines=generate(i);
  expect(lines.length).toBe(i===1?172:112);
  for(const points of lines){
    expect(points.split(" ").every(pair=>{
      const [x,y]=pair.split(",").map(Number);
      return x>0 && x<680 && y>0 && y<710;
    })).toBe(true);
  }
});
