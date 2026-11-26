export function observationRandom(seed){
 let state=seed;
 return ()=>{
  state=(Math.imul(1664525,state)+1013904223)>>>0;
  return state/2**32;
 };
}
