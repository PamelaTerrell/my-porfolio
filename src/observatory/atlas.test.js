import {test,expect} from "vitest";
import {atlas,lab} from "./atlas";
import {portfolioProjects} from "../data/projects";

const projects=atlas.flatMap(g=>g.items);
test("each portfolio entry has one atlas location and a real preview",()=>{
  expect(projects.map(p=>p.name).sort()).toEqual(portfolioProjects.map(p=>p.name).sort());
  for(const p of projects){
    expect(p.screen).toBeTruthy();
    expect(p.url).toMatch(/^https:/);
  }
});
test("every laboratory sequence belongs to an existing product",()=>{
  for(const [key,steps] of Object.entries(lab)){
    expect(projects.some(p=>(p.slug || p.name)===key)).toBe(true);
    expect(steps).toHaveLength(3);
  }
});
