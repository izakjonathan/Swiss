import assert from 'node:assert/strict';
import {advanceScrollSpring,contactResponse,cardResponse,visualRest} from '../lib/scroll-spring.ts';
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
for(const fps of [30,60,120]){
 let contact={position:0,velocity:0};
 for(let i=0;i<fps;i++)contact=advanceScrollSpring(contact,1,1/fps,contactResponse);
 assert(Math.abs(contact.position-1)<.00001,'Contact spring must settle at every refresh rate');
}
const contactFirst=advanceScrollSpring({position:0,velocity:0},1,1/60,contactResponse);
assert(contactFirst.position>0&&contactFirst.position<.1,'Footer must ease into motion instead of following raw scroll');
// Scale and lift have different perceptual rest thresholds in the reference.
for(const fps of [30,60,120]){
 let scale={position:1,velocity:0},lift={position:0,velocity:0},elapsed=0;
 while(elapsed<.75-1e-9){const dt=Math.min(1/fps,.75-elapsed);scale=advanceScrollSpring(scale,.8,dt,cardResponse,visualRest);lift=advanceScrollSpring(lift,-57,dt);elapsed+=dt;}
 assert.equal(scale.position,.8,'Scale must stop resizing before imperceptible lift finishes');
 assert.notEqual(lift.position,-57,'The independent lift must retain its smooth tail');
 const reversal=advanceScrollSpring(scale,1,1/fps,cardResponse,visualRest);
 assert(reversal.position>.8&&reversal.position<1,'Reversing after scale settles must ease out of rest');
}
let regular={position:0,velocity:0},irregular={position:0,velocity:0};
for(let i=0;i<18;i++)regular=advanceScrollSpring(regular,1,1/60);
for(const dt of [1/60,.1,.05,1/12,.05])irregular=advanceScrollSpring(irregular,1,dt);
assert(Math.abs(regular.position-irregular.position)<1e-10,'Long frames must preserve elapsed spring time');
console.log('Scroll response: 20 continuity, scale-rest, long-frame and refresh-rate checks passed');
