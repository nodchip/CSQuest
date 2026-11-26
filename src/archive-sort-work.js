import {insertionAction,insertionNeedsSwap,startInsertionCards} from './insertion-workshop.js';
import {selectionMinimum,selectionStep,startSelectionCards} from './selection-sort.js';

export const insertionWorkCards=[
 '左端に着いたら、そこで札を収める',
 '比較するときは、左の札の値が大きい場合だけ入れ替える',
 '比較するときは、左の札の値が同じ場合も入れ替える',
];
export const selectionWorkCards=[
 '2A・2B・1 の列で試す',
 '1・2A・2B の列で試す',
 '3・2・1 の列で試す',
];
export const sortingCostCards=[
 '選択ソートは、先頭を決めるたび残りを全部調べる',
 '逆順の挿入ソートは、新しい札を左端まで動かす',
 '昇順の挿入ソートは、新しい札を左隣と一度ずつ比べる',
 '選択ソートは、逆順のときだけ比較を多く行う',
 '両手順とも、逆順で札が２倍になると比較も２倍になる',
];

export function traceInsertionWork(cards,moveEqual=false){
 let state=startInsertionCards(cards);
 const passes=[];
 while(!state.done){
  const start=state.i;
  state=insertionAction(state,insertionNeedsSwap(state,moveEqual)?'swap':'settle',moveEqual);
  if(state.i!==start)passes.push(state.items.slice(0,state.i));
 }
 return {items:state.items,comparisons:state.comparisons,passes};
}

export function traceSelectionWork(cards){
 let state=startSelectionCards(cards);
 const passes=[];
 while(state.phase!=='done'){
  if(state.phase==='compare')state=selectionStep(state,selectionMinimum(state));
  else {
   state=selectionStep(state,'place');
   passes.push(state.items);
  }
 }
 return {items:state.items,comparisons:state.comparisons,passes};
}

const label=cards=>cards.map(card=>card.id).join('・');
const ties=[
 [{id:'2A',value:2},{id:'2B',value:2},{id:'1',value:1}],
 [{id:'1',value:1},{id:'2A',value:2},{id:'2B',value:2}],
 [{id:'3',value:3},{id:'2',value:2},{id:'1',value:1}],
];

export function runInsertionWork(selection){
 if(selection.length!==2||!selection.includes(0)||(!selection.includes(1)&&!selection.includes(2)))return {ok:false,lines:['左端で止まる動きと、値を比べるときの動きを１つずつ選びましょう。']};
 const keepsOrder=selection.includes(1);
 const cards=ties[0],trial=traceInsertionWork(cards,!keepsOrder);
 return {ok:keepsOrder,lines:[
  `最初の列 ${label(cards)}。`,
  ...trial.passes.map((pass,i)=>`${i+2}枚目を加えたあと、整列済みの部分は ${label(pass)}。`),
  keepsOrder?'同じ値の2A・2Bは、最初と同じ順です。':'同じ値の2A・2Bの順序が入れ替わりました。',
 ]};
}

export function runSelectionWork(selection){
 if(selection.length!==1||!Object.hasOwn(ties,selection[0]))return {ok:false,lines:['反例を探す列を１つ選びましょう。']};
 const index=selection[0],cards=ties[index],trial=traceSelectionWork(cards);
 const message=[
  '同じ値の2A・2Bが逆順になりました。１と先頭の2Aを交換したときに、2Aが2Bを追い越しています。',
  'この列はすでに昇順で、同じ値の2A・2Bの順も変わりませんでした。',
  '同じ値の札がないので、同じ値の順序を保つかはこの列から分かりません。',
 ][index];
 return {ok:index===0,lines:[`最初の列 ${label(cards)}。`,...trial.passes.map((pass,i)=>`${i+1}枚目を確定したあと ${label(pass)}。`),message]};
}

export function runSortingCosts(selection){
 const measurements=[4,8,16,32].map(size=>{
  const ascending=Array.from({length:size},(_,i)=>({id:`${i+1}`,value:i+1})),descending=[...ascending].reverse();
  const insertionAscending=traceInsertionWork(ascending).comparisons,insertionDescending=traceInsertionWork(descending).comparisons;
  const selectionAscending=traceSelectionWork(ascending).comparisons,selectionDescending=traceSelectionWork(descending).comparisons;
  return `${size}枚。挿入ソートは昇順 ${insertionAscending}回、逆順 ${insertionDescending}回。選択ソートは昇順 ${selectionAscending}回、逆順 ${selectionDescending}回。`;
 });
 const explanation='選択ソートは残りの札を n−1枚、n−2枚、…、１枚と比べます。逆順の挿入ソートも１回、２回、…、n−1回と比べます。合計はいずれも n(n−1)/2 回です。札が増えると、比較回数はおおむね枚数の二乗に比例して増えます。';
 return {ok:selection.length===3&&[0,1,2].every(card=>selection.includes(card)),lines:[...measurements,explanation]};
}
