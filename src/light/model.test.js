import {it, expect} from 'vitest';
import {images, source} from './model';
it.each([-.8,-.3,0,.3,.8])('maps both image positions to the source at %s', beta=>{
  const [left,right]=images(beta);
  expect(left*right).toBeCloseTo(-1,10);
  for(const x of [left,right])expect(source(x,0,true)[0]).toBeCloseTo(beta,10);
});
it('maps a unit ring to a central source and excludes the singularity',()=>{
  for(let i=0;i<36;i++)expect(Math.hypot(...source(Math.cos(i),Math.sin(i),true))).toBeLessThan(1e-12);
  expect(source(0,0,true)).toBeNull();
  expect(source(.3,.4,false)).toEqual([.3,.4]);
});
