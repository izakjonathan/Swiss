export type ScrollSpring={position:number;velocity:number};
export type SpringRest={delta:number;speed:number};
const preciseRest:SpringRest={delta:.00001,speed:.0001};
export const visualRest:SpringRest={delta:.001,speed:.01};
export type SpringResponse={slow:number;fast:number}|{decay:number;frequency:number};
export function springResponse(stiffness:number,damping:number,mass=1):SpringResponse{
 const discriminant=damping*damping-4*mass*stiffness;
 return discriminant>=0?{slow:(-damping+Math.sqrt(discriminant))/(2*mass),fast:(-damping-Math.sqrt(discriminant))/(2*mass)}:{decay:-damping/(2*mass),frequency:Math.sqrt(-discriminant)/(2*mass)};
}
export const cardResponse=springResponse(500,60);
export const contactResponse=springResponse(708,60,.9);
export const galleryResponse=springResponse(590,60,1.3);
export const introResponse=springResponse(1000,48,.7);
export const aboutResponse=springResponse(628,14,.1);
export const storyResponse=springResponse(173,11,.1);
// Exact solutions preserve velocity on reversal and across refresh rates.
export function advanceScrollSpring(state:ScrollSpring,target:number,seconds:number,response:SpringResponse=cardResponse,rest:SpringRest=preciseRest):ScrollSpring{
 const delta=state.position-target;let position:number,velocity:number;
 if('frequency'in response){
  const {decay,frequency}=response;const a=delta,b=(state.velocity-decay*delta)/frequency,e=Math.exp(decay*seconds),c=Math.cos(frequency*seconds),s=Math.sin(frequency*seconds);
  position=target+e*(a*c+b*s);velocity=e*((decay*a+frequency*b)*c+(decay*b-frequency*a)*s);
 }else{
  const {slow,fast}=response;const a=(state.velocity-fast*delta)/(slow-fast)*Math.exp(slow*seconds),b=(slow*delta-state.velocity)/(slow-fast)*Math.exp(fast*seconds);
  position=target+a+b;velocity=slow*a+fast*b;
 }
 if(Math.abs(position-target)<rest.delta&&Math.abs(velocity)<rest.speed)return {position:target,velocity:0};
 return {position,velocity};
}
