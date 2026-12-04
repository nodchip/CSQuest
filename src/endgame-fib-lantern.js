import {fibReplay} from './fib-tabling.js';

export function fibLanternReason(kind,{state,done},action){
 if(kind==='compare'){
  if(done)return '一度求めた F(2) などを記録して使うと、その下の問いも解き直さずに済みます。計算は15回から6回に減り、F(5) の答えはどちらも5です。';
  if(action==='answer:different')return '二つとも F(5) の答えは5です。記録を使うと、省けるのは同じ問いを繰り返して解く仕事です。';
  return 'この記録で数えたのは、記録を使わずに入った計算の回数です。記録を調べる時間や、同じ小さな問いが繰り返し出るかは、問題ごとに変わります。';
 }
 if(done)return kind==='memo'
  ?`記録にある答えを ${state.hits} 回使ったので、その先の問いを解き直さずに済みました。F(5) は ${state.result}、実際に計算に入った回数は ${state.computations} 回です。`
  :`前に求めた答えも残さないため、途中で同じ F(2) が現れれば、その下の問いをもう一度解きます。F(5) は ${state.result}、計算に入った回数は ${state.computations} 回です。`;
 const frame=state.stack.at(-1),question=`F(${frame.n})`;
 if(frame.phase==='right')return `一つ目の答え ${frame.left} が返りました。合計には二つ目の F(${frame.n-2}) の答えも要ります。`;
 if(frame.phase==='sum')return `二つの答え ${frame.left} と ${frame.right} がそろっています。これを足すと、待っている ${question} の答えを返せます。`;
 if(Object.hasOwn(state.cache,frame.n))return `${question} の答え ${state.cache[frame.n]} は記録にあります。この依頼では、下の問いに分ける前にその答えを使います。`;
 if(frame.n<2)return `${question} は、これ以上小さな問いを作らずに ${frame.n} を返せるところまで来ています。`;
 if(action==='do:reuse')return `${question} の答えはまだ記録にありません。二つの小さな問いを解いてから、この答えを求めます。`;
 return `${question} は、0や1のときのように答えが決まっていません。F(${frame.n-1}) から始め、そのあと F(${frame.n-2}) を解きます。`;
}

export function replayFibLantern(kind,history){if(!['plain','memo','compare'].includes(kind)||!Array.isArray(history)||history.length>31)return null;let done=false,ops=[];for(const action of history){if(typeof action!=='string'||done)return null;if(kind==='compare'){if(action!=='answer:reuse')return null;done=true;continue;}if(action==='check'){try{if(fibReplay(kind,ops).result===null)return null;}catch{return null;}done=true;continue;}const m=/^do:(expand|right|sum|base|reuse)$/.exec(action);if(!m)return null;try{fibReplay(kind,[...ops,m[1]]);}catch{return null;}ops.push(m[1]);}return {ops,done,state:kind==='compare'?null:fibReplay(kind,ops)};}
export function advanceFibLantern(kind,history,action){const p=replayFibLantern(kind,history);if(!p||p.done)return null;const next=action==='reset'?[]:[...history,action];return replayFibLantern(kind,next)?next:null;}
