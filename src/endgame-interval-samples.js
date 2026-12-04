import {confidenceInterval} from './confidence-interval.js';

export function intervalSampleReason(kind,progress,action){
 if(kind==='coverage'){
  if(progress.done)return '平均が4、4.5、5のとき、平均を中心とした幅1の区間に母平均4.5が入ります。順に3通り、4通り、3通りなので、16通り中10通りです。';
  if(action==='answer:16')return '長さ3を二度選ぶと区間は2.5〜3.5で、4.5はその上にあります。この組を含めずに数えるので、16個すべては入りません。';
  return '区間の端に4.5がある場合も数えます。例えば3と5なら3.5〜4.5、4と6なら4.5〜5.5です。両端を含める約束で、印の付いた結果を数えます。';
 }
 const {low,high,contains}=progress.sample;
 return contains?`4.5は、下の端${low}より大きく、上の端${high}より小さいので、この区間に入ります。`:
  `この区間の上の端は${high}です。畑全体の平均4.5はそれより大きいので、区間の外にあります。`;
}

export function replayIntervalSamples(kind,history){
 if(!['inside','outside','coverage'].includes(kind)||!Array.isArray(history)||history.length>40)return null;
 let seen=[],sampled=false,done=false;
 for(const action of history){
  if(typeof action!=='string'||done)return null;
  if(action==='reset'){seen=[];sampled=false;continue;}
  if(kind!=='coverage'&&action==='sample'&&!sampled){sampled=true;continue;}
  if(kind==='inside'&&sampled&&action==='answer:inside'||kind==='outside'&&sampled&&action==='answer:outside'){done=true;continue;}
  const m=/^probe:([0-3]):([0-3])$/.exec(action);
  if(kind==='coverage'&&m){const k=`${m[1]}:${m[2]}`;if(seen.includes(k))return null;seen.push(k);continue;}
  if(kind==='coverage'&&seen.length===16&&action==='answer:10'){done=true;continue;}
  return null;
 }
 const pair=kind==='inside'?[0,3]:[0,0],sample=kind==='coverage'?null:confidenceInterval(4.5,...pair,0.5),covered=seen.filter(k=>{const [a,b]=k.split(':').map(Number);return confidenceInterval(4.5,a,b,0.5).contains;}).length;
 return {seen,sampled,sample,covered,done};
}
export function advanceIntervalSamples(kind,history,action){const p=replayIntervalSamples(kind,history);if(!p||p.done)return null;const next=action==='reset'?[]:[...history,action];return replayIntervalSamples(kind,next)?next:null;}
