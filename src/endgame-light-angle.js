function unitVector(vector){
  const scale=vector.reduce((largest,value)=>Math.max(largest,Math.abs(value)),0);
  if(scale===0)return null;
  const scaled=vector.map(value=>value/scale);
  const length=Math.sqrt(scaled.reduce((sum,value)=>sum+value*value,0));
  return scaled.map(value=>value/length);
}

export function angleInDegrees(a,b){
  if(!Array.isArray(a)||!Array.isArray(b)||a.length===0||a.length!==b.length||
      ![...a,...b].every(Number.isFinite))throw new RangeError('同じ次元の実ベクトルが必要です。');
  const u=unitVector(a),v=unitVector(b);
  if(!u||!v)return null;
  const cosine=u.reduce((sum,value,i)=>sum+value*v[i],0);
  return Math.acos(Math.min(1,Math.max(-1,cosine)))*180/Math.PI;
}

export const lightAngleCases=[
  {a:[2,1,-2],b:[1,0,-2],dots:[0,6,-2],lengths:['6,5','9,5','9,3'],angles:['63.4','26.6','90.0']},
  {a:[1,1,1,1],b:[-1,-1,0,0],dots:[-1,2,-2],lengths:['4,2','2,4','4,4'],angles:['135.0','45.0','90.0']},
  {a:[2,1,2],b:[1,0,-1],dots:[4,0,-4],lengths:['5,0','5,2','9,2'],angles:['0.0','180.0','90.0']},
  {a:[1,2,2],b:[2,4,4],dots:[18,9,-18],lengths:['9,18','9,36','18,36'],angles:['90.0','0.0','180.0']},
  {a:[1,2,2],b:[-2,-4,-4],dots:[18,0,-18],lengths:['9,36','9,18','9,0'],angles:['180.0','0.0','90.0']},
  {a:[0,0,0],b:[1,2,3],dots:[0,6,1],lengths:['0,6','6,14','0,14'],angles:['0.0','undefined','90.0']},
];

export function lightAngleAnswer({a,b}){
  const angle=angleInDegrees(a,b);
  const dot=a.reduce((sum,value,i)=>sum+value*b[i],0);
  const squaredLengths=[a,b].map(vector=>vector.reduce((sum,value)=>sum+value*value,0));
  return {dot,squaredLengths,angle:angle===null?'undefined':angle.toFixed(1)};
}

export function replayLightAngle(history){
  const steps=['dot','length','angle'];
  if(!Array.isArray(history)||history.length>lightAngleCases.length*steps.length)return null;
  for(const [index,action] of history.entries()){
    const step=steps[index%steps.length];
    const answer=lightAngleAnswer(lightAngleCases[Math.floor(index/steps.length)]);
    const value=step==='length'?answer.squaredLengths.join(','):answer[step];
    if(action!==`${step}:${value}`)return null;
  }
  const scene=Math.floor(history.length/steps.length),step=steps[history.length%steps.length];
  return {scene,step,done:scene===lightAngleCases.length};
}
