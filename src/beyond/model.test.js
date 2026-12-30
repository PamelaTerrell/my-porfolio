import {test,expect} from "vitest";
import {works,voices,flows,lenses,byId,score} from "./model";
test("all projects can be reached by interest and by stable id",()=>{
  expect(new Set(lenses.flatMap(l=>l.items))).toEqual(new Set(works));
  expect(new Set(works.map(p=>p.id)).size).toBe(13);
  for(const {id,nodes} of flows){
    expect(byId(id).screen).toBeTruthy();
    expect(nodes).toHaveLength(5);
  }
});
test("duet uses distinct product voices and repeatable geometry",()=>{
  expect(new Set(voices.map(v=>v.p.name)).size).toBe(6);
  const a=score(3,11,42);
  expect(a).toEqual(score(3,11,42));
  expect(a[0]).not.toEqual(score(3,11,60)[0]);
  expect(a[0].split(" ").at(-1)).toEqual(a[0].split(" ")[0]);
});

import {proposal} from "./model";
test("each pairing offers its own reversible invitation",()=>{
  const questions=new Set();
  voices.forEach((a,i)=>voices.slice(i+1).forEach(b=>{
    expect(proposal(a,b)).toBe(proposal(b,a));
    questions.add(proposal(a,b));
  }));
  expect(questions.size).toBe(15);
});
