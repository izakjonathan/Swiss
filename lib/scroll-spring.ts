export type ScrollSpring = { position: number; velocity: number };

// Overdamped response fitted to continuous captures of the supplied reference.
// k=300, c=35, mass=1 gives poles -15 and -20; this integrates it exactly.
export function advanceScrollSpring(state: ScrollSpring, target: number, seconds: number): ScrollSpring {
 const delta=state.position-target;
 const slow=(state.velocity+20*delta)/5;
 const fast=delta-slow;
 const a=slow*Math.exp(-15*seconds);
 const b=fast*Math.exp(-20*seconds);
 const position=target+a+b;
 const velocity=-15*a-20*b;
 if(Math.abs(position-target)<.00001&&Math.abs(velocity)<.0001)return {position:target,velocity:0};
 return {position,velocity};
}
