import {createLinkedTrial,linkedReach,stepLinked} from './linked-list.js';
import {stackPop} from './endgame-stack.js';

export const harborShelfCards=[
 '荷札の左側を番号、右側を品名として控える',
 '荷札の左側を品名、右側を番号として控える',
 '空き棚も残し、指定された番号の棚を調べる',
 '空きを詰めてから、指定された番号の棚を調べる',
];

export function runHarborShelfTrial(cards){
 if([0,2].some(i=>cards.includes(i)===cards.includes(i+1))){
  return {ok:false,lines:['荷札の番号と品名、棚から荷札を探す方法を、それぞれ一つ選んでください。']};
 }
 const tuples=[['A','薬草'],null,['B','手紙']];
 const shelf=tuples.map(tuple=>{
  if(!tuple)return null;
  const [first,second]=tuple;
  return cards.includes(0)?{id:first,cargo:second}:{id:second,cargo:first};
 });
 const lookup=cards.includes(2)?shelf:shelf.filter(Boolean);
 const lines=tuples.map((_,index)=>{
  const entry=lookup[index];
  return `棚${index+1}：${entry?`番号 ${entry.id}、品名 ${entry.cargo}`:'荷物なし'}。`;
 });
 return {ok:cards.includes(0)&&cards.includes(2),lines};
}

const routeSteps=[['X','B'],['A','X'],['X','C'],['B','A']];
export const harborRouteCards=routeSteps.map(([from,to])=>`${from} の次を ${to} にする`);

export function runHarborRouteTrial(cards){
 let state=createLinkedTrial('insert'),inserted=false;
 const lines=[];
 for(const choice of cards){
  const [from,to]=routeSteps[choice];
  const updated=stepLinked(state,from,to),reach=linkedReach(updated);
  inserted||=reach.order.join('')==='AXBC'&&!reach.cycle;
  lines.push(`${updated.message} 今の巡回順：${reach.order.join(' → ')}。${reach.cycle?' また通った場所に戻ります。':''}`);
  state=updated;
 }
 const final=linkedReach(state);
 return {ok:cards.length===3&&inserted&&final.order.join('')==='AXC'&&!final.cycle,lines};
}

export const harborUndoCards=[
 '変更前を積み、荷札Aを発送済みにする',
 '変更前を積み、荷札Bを発送済みにする',
 '一番上の記録を、取り出さずに確認する',
 '一番上の記録を取り出し、その状態に戻す',
 '一番下の記録を取り出し、その状態に戻す',
];

export function runHarborUndoTrial(cards){
 let sent=[],history=[],inspected=false;
 const lines=[];
 const show=ids=>ids.join('・')||'なし';
 for(const card of cards){
  if(card===0||card===1){
   history=[...history,sent];
   sent=[...sent,card===0?'A':'B'];
   lines.push(`変更前を積みました。発送済みは ${show(sent)}。`);
  }else if(card===2){
   inspected=history.length===2&&sent.join('')==='AB';
   lines.push(history.length?`一番上の記録は 発送済み ${show(history.at(-1))}。記録は${history.length}枚のままです。`:'変更の記録がありません。');
  }else{
   const restored=card===3?stackPop(history):{value:history[0]??null,rest:history.slice(1)};
   history=restored.rest;
   if(restored.value)sent=restored.value;
   lines.push(restored.value?`記録を戻しました。発送済みは ${show(sent)}。記録は残り${history.length}枚。`:'戻せる変更がありません。');
  }
 }
 return {ok:cards.length===4&&inspected&&sent.join('')==='A'&&history.length===1,lines};
}
