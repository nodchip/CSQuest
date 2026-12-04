import {newStreamTrial,streamStep,streamDone} from './lazy-stream.js';

export function streamJourneyReason(kind,progress){
 if(progress.done)return {
  eager:'取り出す前に4個すべてを作ったので、先頭の2個を取ったあとにも、使わない灯が2個残っています。',
  lazy:'次の灯を取るたびに1個ずつ作ったので、2個取ったところで生成も2個です。残りの灯を作る作業はあとに回せます。',
  infinite:'方法Aでは、作る灯がいつまでも残るため、最初の取り出しに進めません。方法Bでは1個作るたびに渡せるので、先頭の3個を受け取れます。',
 }[kind];
 if(kind==='infinite')return `方法Bで作ったのは${progress.second.generated}個です。先頭の3個を取った時点でも、求めれば次の灯が続きます。`;
 if(kind==='lazy')return 'この方法では取り出すときに灯を一つずつ作ります。全体を先に用意すると、使わない3個目と4個目まで作ることになります。';
 if(progress.first.generated)return '灯はもう4個そろっています。もう一度作らず、先頭から必要な2個を取ります。';
 return 'まだ灯を一つも作っていません。この方法で取り出せるのは、4個を作り終えてからです。';
}

export function replayStreamJourney(kind,history){
 if(!['eager','lazy','infinite'].includes(kind)||!Array.isArray(history)||history.length>6)return null;
 let first=newStreamTrial(),second=kind==='infinite'?newStreamTrial():null,done=false;
 for(const action of history){
  if(done||typeof action!=='string')return null;
  if(kind==='infinite'&&action==='answer:prefix'&&first.stuck&&streamDone('infiniteLazy',second)){done=true;continue;}
  let id,target,op;
  if(kind==='infinite'){
   const m=/^(eager|lazy):(prepare|take)$/.exec(action);if(!m)return null;
   id=m[1]==='eager'?'infiniteEager':'infiniteLazy';target=m[1]==='eager'?first:second;op=m[2];
  }else{if(!['prepare','take'].includes(action))return null;id=kind==='eager'?'finiteEager':'finiteLazy';target=first;op=action;}
  const next=streamStep(id,target,op);if(next.history.length!==target.history.length+1)return null;
  if(kind==='infinite'&&id==='infiniteLazy')second=next;else first=next;
  if(kind!=='infinite'&&streamDone(id,first))done=true;
 }
 return {first,second,done,ready:kind==='infinite'&&first.stuck&&streamDone('infiniteLazy',second)};
}
export function advanceStreamJourney(kind,history,action){const p=replayStreamJourney(kind,history);if(!p||p.done)return null;const next=action==='reset'?[]:[...history,action];return replayStreamJourney(kind,next)?next:null;}
