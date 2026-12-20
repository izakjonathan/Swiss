import assert from 'node:assert/strict';
import {advanceScrollSpring} from '../lib/scroll-spring.ts';
function simulate(fps){let state={position:0,velocity:0};for(let i=0;i<fps;i++)state=advanceScrollSpring(state,1,1/fps);return state;}
const slow=simulate(30),normal=simulate(60),fast=simulate(120);
assert(Math.abs(slow.position-normal.position)<.00001&&Math.abs(fast.position-normal.position)<.00001,'Spring response must be independent of refresh rate');
assert(Math.abs(normal.position-1)<.0001,'Spring must settle');
let state=advanceScrollSpring({position:0,velocity:0},1,1/60);
assert(state.position>0&&state.position<.1,'First input must ease into motion');
state=advanceScrollSpring(state,0,1/60);
assert(Number.isFinite(state.position)&&Number.isFinite(state.velocity),'Direction reversal must keep a finite continuous state');
let maximum=0;state={position:0,velocity:0};
for(let i=0;i<240;i++){state=advanceScrollSpring(state,1,1/240);maximum=Math.max(maximum,state.position);}
assert(maximum<=1,'Overdamped motion must not bounce beyond its endpoint');
const identical=advanceScrollSpring({position:.4,velocity:.2},.8,0);
assert(Math.abs(identical.position-.4)<1e-12&&Math.abs(identical.velocity-.2)<1e-12,'Zero elapsed time must not jump');
console.log('Scroll response: 6 continuity and refresh-rate checks passed');
