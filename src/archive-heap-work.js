import {createHeapSort,probeHeapSort,stepHeapSort} from './heap-sort.js';

export const heapBuildCards=[
 '子を持つ親を、番号の大きい位置から順に整える',
 '位置０の根だけを整えれば、最大ヒープになる',
];
export const heapExtractCards=[
 '根を、未確定部分の最後の札と交換する',
 '最後に移した札を確定し、未確定部分を１枚減らす',
 '残った範囲だけで、根から大きい子と交換して整える',
 'すでに確定した札も含めて、列全体を整え直す',
];
export const heapOrderCards=[
 '1・2A・2B。同じ値の到着順を保つ',
 '1・2B・2A。同じ値の到着順が逆になる',
 '2A・2B・1。値が小さい順には並ばない',
];
export const heapCostCards=[
 '下から整える構築は、深くまで降りる必要のある節が少ないので、全体で O(n) の手間',
 '取り出しは、根から木の高さまで整えるので、１回につき最大 O(log n) の手間',
 '取り出しを繰り返すため、整列全体の最悪の手間は Θ(n log n)',
 '配列で表すヒープでは、整列済みの部分を別の配列に保存する必要がある',
];

const valueOf=card=>card.value;
const numbered=values=>values.map(value=>({value,id:String(value)}));
const show=items=>items.map(({id})=>id).join('・')||'なし';
const heapInput=numbered([1,2,3,4,5,6,7]);

function repairHeap(state){
 const {target,comparisons}=probeHeapSort(state,valueOf);
 return {state:stepHeapSort(state,target===null?'settle':`swap:${target}`,valueOf),comparisons};
}

export function traceHeapWork(cards,rootOnly=false){
 let state=createHeapSort(cards);
 if(rootOnly&&state.phase==='build')state={...state,buildIndex:0,focus:0};
 let buildComparisons=0,extractComparisons=0;
 const builds=[],extractions=[];
 while(state.phase==='build'){
  const focus=state.buildIndex;
  const next=repairHeap(state);
  buildComparisons+=next.comparisons;
  state=next.state;
  if(state.phase!=='build'||state.buildIndex!==focus)builds.push({focus,items:state.values});
 }
 const heap=state.values;
 while(!rootOnly&&state.phase==='extract'){
  state=stepHeapSort(state,'extract',valueOf);
  const {active,values:afterSwap}=state;
  while(state.phase==='sift'){
   const next=repairHeap(state);
   extractComparisons+=next.comparisons;
   state=next.state;
  }
  extractions.push({active,afterSwap,items:state.values});
 }
 return {heap,builds,extractions,items:state.values,buildComparisons,extractComparisons};
}

export function runHeapBuild(selection){
 if(selection.length!==1)return {ok:false,lines:['どの親から整えるか選びましょう。']};
 const rootOnly=selection.includes(1);
 const {heap,builds}=traceHeapWork(heapInput,rootOnly);
 const violation=heap.findIndex((card,i)=>i>0&&card.value>heap[Math.floor((i-1)/2)].value);
 const describe=violation<0?`根の ${heap[0].id} が全体の最大です。`:
  `位置 ${Math.floor((violation-1)/2)} の親より位置 ${violation} の子の値が大きく、上に大きい値を置く約束が守られていません。`;
 return {ok:!rootOnly,lines:[
  `最初の列 ${show(heapInput)}。`,
  ...builds.map(({focus,items})=>`位置 ${focus} を根にした部分を整えました。列 ${show(items)}。`),describe,
 ]};
}

export function runHeapExtract(sequence){
 const {heap,extractions}=traceHeapWork(heapInput);
 const selected=[0,1,2].every((action,i)=>sequence[i]===action);
 if(sequence.length!==3||!selected)return {ok:false,lines:[
  `いまの根は ${heap[0].id} で、未確定部分の最後は ${heap.at(-1).id} です。最大の札が未確定のままにならない順を選びましょう。`,
  '最後の位置に移して確定した札は、次に根を整えるときの範囲から外します。',
 ]};
 return {ok:true,lines:[
  `最初に上ほど大きく並べた棚 ${show(heap)}。`,
  ...extractions.map(({active,afterSwap,items})=>`最大の ${afterSwap[active].id} を確定。根を整えたあとの未確定部分 ${show(items.slice(0,active))}。確定済み ${show(items.slice(active))}。`),
  '最後の１枚は最小として先頭に残ります。',
 ]};
}

export function runHeapOrder(selection){
 if(selection.length!==1)return {ok:false,lines:['同じ値の札の最終順を予想しましょう。']};
 const cards=[{id:'2A',value:2},{id:'2B',value:2},...numbered([1])];
 const trial=traceHeapWork(cards);
 return {ok:selection.includes(1),lines:[
  `最初に荷を並べた棚 ${show(trial.heap)}。最大の 2A を末尾に移すと ${show(trial.extractions[0].afterSwap)}。`,
  `最終順 ${show(trial.items)}。同じ値の到着順が逆になりました。`,
 ]};
}

export function runHeapCosts(selection){
 const measurements=[7,15,31,63].map(size=>{
  const cards=numbered(Array.from({length:size},(_,i)=>i+1));
  const {buildComparisons,extractComparisons}=traceHeapWork(cards);
  return `${size} 枚。構築で ${buildComparisons} 回、取り出し後の整え直しで ${extractComparisons} 回比較。`;
 });
 return {ok:selection.length===3&&[0,1,2].every(card=>selection.includes(card)),lines:[...measurements,
  '構築では葉を調べ直す必要がありません。１段しか降りない親は多く、２段以上降りられる親は少なくなります。降りられる段を足すと n 未満なので、１段で最大２回でも比較は 2n 回以下です。',
  '取り出しの後は根から木の高さまで調べます。最大 n−1 回の取り出しで、整列全体の最悪の手間は Θ(n log n) です。確定した札は同じ配列の右側に残せます。',
 ]};
}
