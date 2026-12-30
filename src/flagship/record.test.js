import {test,expect} from "vitest";
import {readSeed,record,seed} from "./record";
import {voices} from "../beyond/model";
test("all pairings reproduce valid standalone SVGs from discovery links",()=>{
  for(const [i,a] of voices.entries())for(const b of voices.slice(i+1)){
    const choice=[a,b,89];
    expect(readSeed(seed(choice))).toEqual(choice);
    const doc=new DOMParser().parseFromString(record(choice),"image/svg+xml");
    expect(doc.querySelector("parsererror,script,image,foreignObject")).toBeNull();
    expect(doc.querySelectorAll("polyline")).toHaveLength(32);
  }
});
test("invalid fragments cannot inject artwork or duplicate a voice",()=>{
  const [a,b,n]=readSeed("#genesis/night-listener/night-listener/999");
  expect(a).not.toBe(b);
  expect(n).toBe(42);
});
