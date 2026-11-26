export const productShapeCases=[
  {left:[2,3],right:[3,4],options:['2x4','2x3','3x3']},
  {left:[3,4],right:[2,3],options:['3x3','4x2','2x4']},
  {left:[2,3],right:[2,3],options:['2x3','2x2','3x3']},
  {left:[4,1],right:[1,5],options:['1x1','5x4','4x5']},
  {left:[1,4],right:[4,1],options:['4x4','1x1','1x4']},
  {left:[4,3],right:[3,4],options:['3x3','4x4','4x3']},
];

export function productShape({left,right}){
  return left[1]===right[0]?`${left[0]}x${right[1]}`:'none';
}

export function replayProductShape(history){
  const phases=['dimensions','shape'];
  if(!Array.isArray(history)||history.length>productShapeCases.length*phases.length)return null;
  for(const [index,action] of history.entries()){
    const scene=Math.floor(index/phases.length);
    const phase=phases[index%phases.length];
    const expected=phase==='dimensions'?'dimensions:left-columns-right-rows':`shape:${productShape(productShapeCases[scene])}`;
    if(action!==expected)return null;
  }
  const scene=Math.floor(history.length/phases.length);
  return {scene,phase:phases[history.length%phases.length],done:scene===productShapeCases.length};
}
