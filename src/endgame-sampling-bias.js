export const samplePairs=[[0,1],[0,2],[0,3],[1,2],[1,3],[2,3]];
export const sampleValues=[2,2,6,6];

export function samplingBiasReason(kind,progress,action){
 if(kind==='near')return progress.done
  ?'選んだのは長さ2の薬草を二本です。2＋2を2で割るので、今回の平均は2です。'
  :'4は奥の二本も含めた畑全体の平均です。今回は手前の長さ2を二本だけ選んだので、その二本を平均します。';
 if(kind==='pairs')return progress.done
  ?'手前の二本なら2、奥の二本なら6、片方ずつなら4が四組です。六つの平均を足すと24なので、24÷6で4です。'
  :`${action==='answer:2'?'2になるのは手前の二本だけです。':'6になるのは奥の二本だけです。'}片方ずつ選ぶと4になる組が四つあります。六つすべての平均を、同じ重さで数えます。`;
 if(progress.done)return '手前だけなら短い二本ばかり選ぶので、毎回2です。全六組を等しく選ぶなら、2と6の組を一つずつ、4の組を四つ数え、平均は4です。';
 if(action==='answer:single')return 'たまたま片方ずつ選んだ一組なら4です。次に手前の二本を選べば2になるので、その一組で選び方全体の平均は決まりません。';
 return '全組を同じ確率で選んでも、手前の二本を選んだ一回は2、奥の二本を選んだ一回は6です。4になるのは、その選び方で得られる結果を合わせた平均です。';
}

export function replaySamplingBias(kind,history){
 if(!['near','pairs','compare'].includes(kind)||!Array.isArray(history)||history.length>12)return null;
 let seen=[],done=false;
 for(const action of history){
  if(typeof action!=='string'||done)return null;
  if(kind==='near'&&action==='pick:0'&&!seen.length){seen.push(0);continue;}
  const m=/^pick:([0-5])$/.exec(action);
  if(kind==='pairs'&&m&&!seen.includes(Number(m[1]))){seen.push(Number(m[1]));continue;}
  if(kind==='near'&&seen.length===1&&action==='answer:2'||kind==='pairs'&&seen.length===6&&action==='answer:4'||kind==='compare'&&action==='answer:method'){done=true;continue;}
  return null;
 }
 const means=seen.map(i=>samplePairs[i].reduce((sum,j)=>sum+sampleValues[j],0)/2);
 return {seen,means,done};
}
export function advanceSamplingBias(kind,history,action){const old=replaySamplingBias(kind,history);if(!old||old.done)return null;const next=action==='reset'?[]:[...history,action];return replaySamplingBias(kind,next)?next:null;}
