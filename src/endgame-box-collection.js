import {gcCases,gcCheck,gcReachable} from './garbage-collection.js';
import {createRefTrial,refCounts,refStep} from './reference-counting.js';

export function boxCollectionReason(kind,progress,action){
 const reached=kind==='compare'?[]:gcReachable(kind);
 const allowed=kind==='compare'?['B','C']:Object.keys(gcCases[kind].edges).filter(node=>!reached.includes(node));
 if(progress.done)return kind==='compare'
  ?'根からAを外すとBとCには外から届きません。互いを指す参照が一本ずつ残っていても、根から追うと両方を回収できます。'
  :`根のAから届く${reached.join('・')}を残しました。${allowed.join('・')}へは矢印の向きにたどれないので、あとから根を使う人が困ることなく回収できます。`;
 if(progress.phase==='mark'){
  const missing=reached.find(node=>!progress.selected.includes(node));
  if(missing)return `箱${missing}には根から箱Aを通り、矢印の向きにたどり着けます。印を付けずに回収すると、その道から使う人が箱を失います。`;
  const extra=progress.selected.find(node=>!reached.includes(node));
  return `箱${extra}へ向かう道は、根から矢印の向きにたどれません。印を付けると、根から使う予定のない箱まで残ります。`;
 }
 if(progress.phase==='ref'){
  if(progress.ref.root)return '根がAを指している間は、その参照が1本あります。根からの参照を外すと、Aを使っている矢印が0本になります。';
  return `箱Aを指す矢印は今${refCounts(progress.ref).A}本です。先にAを回収すると、AからBに向いていた矢印も外れます。`;
 }
 if(action==='check')return `根から矢印の向きにたどると${reached.join('・')}に着きます。印を付けた箱はこれからも使えるので、回収するのは残りの箱です。`;
 if(action.startsWith('sweep:')){
  const box=action.split(':')[1];
  return `箱${box}は根からたどり着けます。ここで回収すると、その道を通って使う箱が失われます。`;
 }
 const left=allowed.filter(node=>!progress.swept.includes(node));
 return `根から届かない箱${left.join('・')}がまだ残っています。そこへ向かう道を根からたどれないため、回収できます。`;
}

export function replayBoxCollection(kind,history){
 if(!['chain','cycle','compare'].includes(kind)||!Array.isArray(history)||history.length>40)return null;
 let selected=[],swept=[],phase=kind==='compare'?'ref':'mark',ref=createRefTrial('cycle'),done=false;
 for(const action of history){
  if(typeof action!=='string'||done)return null;
  if(action==='reset'){selected=[];swept=[];phase=kind==='compare'?'ref':'mark';ref=createRefTrial('cycle');continue;}
  if(kind==='compare'&&phase==='ref'){
   const mapped=action==='collect:A'?'A':action==='finish-ref'?'finish':action;
   if(!['release','A','finish'].includes(mapped))return null;
   let next;try{next=refStep(ref,mapped);}catch{return null;}if(next.history.length!==ref.history.length+1)return null;ref=next;if(ref.done)phase='trace';continue;
  }
  if(kind==='compare'&&phase==='trace'&&action==='trace'){phase='sweep';continue;}
  const m=/^toggle:([A-E])$/.exec(action);
  if(kind!=='compare'&&phase==='mark'&&m){const n=m[1];if(!Object.hasOwn(gcCases[kind].edges,n))return null;selected=selected.includes(n)?selected.filter(x=>x!==n):[...selected,n].sort();continue;}
  if(kind!=='compare'&&phase==='mark'&&action==='check'&&gcCheck(kind,selected)){phase='sweep';continue;}
  const x=/^sweep:([A-E])$/.exec(action);
  if(phase==='sweep'&&x){const n=x[1],allowed=kind==='compare'?['B','C']:Object.keys(gcCases[kind].edges).filter(v=>!gcReachable(kind).includes(v));if(!allowed.includes(n)||swept.includes(n))return null;swept.push(n);continue;}
  if(action==='finish'&&phase==='sweep'){const needed=kind==='compare'?2:Object.keys(gcCases[kind].edges).length-gcReachable(kind).length;if(swept.length!==needed)return null;done=true;continue;}
  return null;
 }
 return {selected,swept,phase,ref,done};
}
export function advanceBoxCollection(kind,history,action){const p=replayBoxCollection(kind,history);if(!p||p.done)return null;const next=action==='reset'?[]:[...history,action];return replayBoxCollection(kind,next)?next:null;}
