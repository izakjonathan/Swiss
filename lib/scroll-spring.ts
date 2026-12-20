export type ScrollSpring = { position: number; velocity: number };
export type SpringResponse = { slow: number; fast: number };

// The reference's scroll effects use separate overdamped springs.
// Cards: k=500, c=60, m=1. Contact: k=708, c=60, m=0.9.
export const cardResponse: SpringResponse = {slow:-10,fast:-50};
const contactRoot=Math.sqrt(60*60-4*.9*708);
export const contactResponse: SpringResponse = {slow:(-60+contactRoot)/1.8,fast:(-60-contactRoot)/1.8};

// Exact integration preserves the response at different refresh rates and reversals.
export function advanceScrollSpring(state: ScrollSpring, target: number, seconds: number, response: SpringResponse=cardResponse): ScrollSpring {
 const {slow,fast}=response;
 const delta=state.position-target;
 const a=(state.velocity-fast*delta)/(slow-fast)*Math.exp(slow*seconds);
 const b=(slow*delta-state.velocity)/(slow-fast)*Math.exp(fast*seconds);
 const position=target+a+b;
 const velocity=slow*a+fast*b;
 if(Math.abs(position-target)<.00001&&Math.abs(velocity)<.0001)return {position:target,velocity:0};
 return {position,velocity};
}
