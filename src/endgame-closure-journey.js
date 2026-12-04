import {closureCases,makeSeal} from './closures.js';

export function closureJourneyReason(kind,action){
 if(kind==='compare')return action==='answer:bindings'
  ?'新しい封印を作るたびに、その封印の倍率を別の札に控えます。だから4を入れると、先に作った2倍の封印は8を、あとで作った3倍の封印は12を返します。'
  :'同じ札の倍率を二つで共有すると、あとで3倍にしたときに最初の封印まで12を返します。記録では最初の封印は8のままです。';
 const {oldFactor,newFactor,input}=closureCases[kind];
 const [operation,slot,raw]=action.split(':');
 const first=slot==='old',factor=first?oldFactor:newFactor,picked=Number(raw);
 const label=first?'最初の封印':'次の封印';
 if(operation==='create')return `${picked}倍を選ぶと、${label}の札には${picked}と記録されます。この依頼で${label}に必要な倍率は${factor}です。`;
 if(picked!==makeSeal(factor)(input))return `${picked}を選びました。${label}の札に書かれた${factor}倍を使うので、${input}×${factor}を計算します。`;
 if(first)return `${label}には作ったときの${factor}が残っています。次の封印を${newFactor}倍にしてから${input}を入れても、${input}×${factor}で${picked}です。`;
 return `最初の封印は${input}×${oldFactor}、次の封印は${input}×${newFactor}を返します。同じ数を入れても、それぞれが自分の札の倍率を使うので、答えが${makeSeal(oldFactor)(input)}と${picked}に分かれました。`;
}

export function replayClosureJourney(kind,history){
 if(!['first','second','compare'].includes(kind)||!Array.isArray(history)||history.length>6)return null;
 let old=null,recent=null,oldAnswer=false,recentAnswer=false,seen=[],done=false;
 for(const action of history){
  if(done||typeof action!=='string')return null;
  if(kind==='compare'){
   const m=/^inspect:(first|second)$/.exec(action);if(m&&!seen.includes(m[1])){seen.push(m[1]);continue;}
   if(action==='answer:bindings'&&seen.length===2){done=true;continue;}return null;
  }
  const c=closureCases[kind];
  if(old===null&&action===`create:old:${c.oldFactor}`){old=c.oldFactor;continue;}
  if(old!==null&&recent===null&&action===`create:recent:${c.newFactor}`){recent=c.newFactor;continue;}
  if(recent!==null&&!oldAnswer&&action===`answer:old:${makeSeal(old)(c.input)}`){oldAnswer=true;continue;}
  if(oldAnswer&&!recentAnswer&&action===`answer:recent:${makeSeal(recent)(c.input)}`){recentAnswer=true;done=true;continue;}
  return null;
 }
 return {old,recent,oldAnswer,recentAnswer,seen,done};
}
export function advanceClosureJourney(kind,history,action){const p=replayClosureJourney(kind,history);if(!p||p.done)return null;const next=action==='reset'?[]:[...history,action];return replayClosureJourney(kind,next)?next:null;}
