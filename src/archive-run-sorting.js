import {mergeSide} from './merge-sort.js';
import {quickClassification,quickRun} from './quick-partition.js';

export const runDetectionCards=[
 '同じ値が続いても、小さい順の並びに含める',
 '大きい順の並びは、値が厳密に下がるところまでを裏返す',
 '短い並びは、次の札を同じ値の後ろへ差し込んで伸ばす',
 '大きい順の並びを裏返すとき、同じ値が続く部分も一緒に裏返す',
];
export const mergeTieCards=['同じ値なら左の列から出す','同じ値なら右の列から出す'];
export const mergeScheduleCards=['８枚の列と、その右の４枚の列','右に続く４枚の列どうし'];
export const mergeGrowthCards=[
 'マージソートでは、併合する段階が対数の速さで増え、各段階で全体の枚数分を書き戻す',
 'クイックソートは、分けた両側が同じくらいの大きさなら、各段階の仕事は全体の枚数以下になる',
 'クイックソートは、片側にほとんどの札が残る状態が続くと、二次の手間になる',
 '整っている列を生かす方法では、全部が一列に整っていれば、ほかの列と合わせる必要はない',
 'クラシックなクイックソートは、どんな偏った分け方でも最悪で n log n の手間で終わる',
];

function insertAfterEqual(items,card){
 let low=0,high=items.length;
 while(low<high){
  const mid=Math.floor((low+high)/2);
  if(items[mid].value<=card.value)low=mid+1;
  else high=mid;
 }
 items.splice(low,0,card);
}

// The minimum length is small so the entire process fits on the board.
export function prepareRuns(cards,minimum,reverseEqual=false){
 const runs=[];
 for(let start=0;start<cards.length;){
  let end=start+1;
  const descending=end<cards.length&&cards[start].value>cards[end].value;
  while(end<cards.length){
   const previous=cards[end-1].value,next=cards[end].value;
   const continues=descending?(next<previous||reverseEqual&&next===previous):next>=previous;
   if(!continues)break;
   end++;
  }
  const natural=cards.slice(start,end);
  const items=descending?[...natural].reverse():[...natural];
  const limit=Math.min(cards.length,Math.max(end,start+minimum));
  for(let i=end;i<limit;i++)insertAfterEqual(items,cards[i]);
  runs.push({natural,items,descending});
  start=limit;
 }
 return runs;
}

export function mergeArchivePair(left,right,preferLeftOnEqual=true){
 const items=[];
 let a=0,b=0,comparisons=0;
 while(a<left.length&&b<right.length){
  comparisons++;
  if(mergeSide(left[a],right[b],preferLeftOnEqual)==='left')items.push(left[a++]);
  else items.push(right[b++]);
 }
 return {items:items.concat(left.slice(a),right.slice(b)),comparisons};
}

export function mergeArchivePasses(cards){
 let runs=cards.map(card=>[card]);
 const writes=[];
 while(runs.length>1){
  const merged=[];
  let count=0;
  for(let i=0;i<runs.length;i+=2){
   if(i+1===runs.length)merged.push(runs[i]);
   else {
    const pair=mergeArchivePair(runs[i],runs[i+1]);
    merged.push(pair.items);
    count+=pair.items.length;
   }
  }
  runs=merged;
  writes.push(count);
 }
 return {items:runs[0]??[],writes};
}

const numbered=values=>values.map(value=>({value,id:String(value)}));
const show=cards=>cards.map(({id})=>id).join('・');
const has=(selection,cards)=>cards.every(card=>selection.includes(card));

export function runArchiveDetection(selection){
 if(!has(selection,[0,2])||(!selection.includes(1)&&!selection.includes(3)))return {ok:false,lines:['昇順・降順の判定と、短い並びを伸ばす方法を選びましょう。']};
 const cards=[...numbered([7]),{id:'5A',value:5},{id:'5B',value:5},...numbered([2,8])];
 const reverseEqual=selection.includes(3);
 const [run,tail]=prepareRuns(cards,4,reverseEqual);
 const straight=prepareRuns(numbered([1,2,3,4,5]),4);
 return {ok:!reverseEqual,lines:[
  `元の列 ${show(cards)}。最初に見つけた降順 ${show(run.natural)}。向きを変えて短い列なら差し込み、${show(run.items)} になりました。残りは ${show(tail.items)}。`,
  reverseEqual?'5A と 5B まで裏返してしまい、同じ値の順序が変わりました。':'降順は 5A で止まりました。あとから差し込む 5B は 5A の後ろに入ります。',
  `はじめから昇順の列は、${straight.length} 本の並びになります。この列は併合する必要がありません。`,
 ]};
}

export function runArchiveMergeTie(selection){
 if(selection.length!==1)return {ok:false,lines:['値が同じとき、どちらの先頭を取るか選びましょう。']};
 const left=[...numbered([1]),{id:'2A',value:2},...numbered([9])],right=[{id:'2B',value:2},...numbered([4])];
 const preferLeft=selection.includes(0);
 const {items,comparisons}=mergeArchivePair(left,right,preferLeft);
 return {ok:preferLeft,lines:[
  `左の列 ${show(left)}、右の列 ${show(right)}。先頭を ${comparisons} 回比べ、${show(items)} に並びました。`,
  preferLeft?'元の列で先にあった 2A が、2B より前に来ました。':'後から来た 2B が、2A より前に出てしまいました。',
 ]};
}

export function runArchiveMergeSchedule(selection){
 if(selection.length!==1||!mergeScheduleCards[selection[0]])return {ok:false,lines:['最初に併合する、隣り合った列を選びましょう。']};
 const cards=numbered([9,10,11,12,13,14,15,16,5,6,7,8,1,2,3,4]);
 const runs=prepareRuns(cards,4).map(run=>run.items);
 const index=selection[0];
 const first=mergeArchivePair(runs[index],runs[index+1]).items;
 const final=index===0?mergeArchivePair(first,runs[2]):mergeArchivePair(runs[0],first);
 const total=first.length+final.items.length;
 return {ok:index===1,lines:[
  `最初の併合で ${first.length} 枚、最後に ${final.items.length} 枚を書き戻しました。合計 ${total} 枚です。`,
  index===0?'途中の列に12枚を書き戻しています。４枚どうしから始めると、この途中の作業を８枚に減らせます。':'先に短い２列を合わせると、８枚の列に８枚の列を合わせられます。',
  `完成した列 ${show(final.items)}。`,
 ]};
}

function quickComparisonCount(id){
 const actions=[];
 let state=quickRun(id,actions);
 while(!state.done){
  const {rest,index,pivot}=state.job;
  actions.push(quickClassification(rest[index],pivot));
  state=quickRun(id,actions);
 }
 return state.comparisons;
}

export function runArchiveMergeGrowth(selection){
 const measurements=[4,8,16,32].map(size=>{
  const cards=numbered(Array.from({length:size},(_,i)=>size-i));
  const {writes}=mergeArchivePasses(cards);
  return `${size} 枚を短い列から順に合わせました。段の数は ${writes.length}、一段で ${size} 枚、合計 ${writes.reduce((sum,count)=>sum+count,0)} 枚を書き戻します。`;
 });
 const first=quickComparisonCount('first'),middle=quickComparisonCount('middle');
 return {ok:selection.length===4&&has(selection,[0,1,2,3]),lines:[...measurements,
  '並べた列を合わせるたびに、列はほぼ倍の長さになります。札の枚数が倍になると、合わせる段が一つ増えます。一段で書き戻すのは全部で札の枚数以下なので、上限は n log n に比例します。',
  `小さい順の７枚を基準で分けるとき、毎回先頭を基準にすると ${first} 回、中央の札なら ${middle} 回分類します。位置を中央にしても、別の入力では値の偏りが生じます。`,
  '値が全部異なり、毎回どの札も同じ確率で基準に選ぶなら、平均の手間は Θ(n log n) です。片側だけに札が残り続けると、最悪は Θ(n²) です。',
  '整っている列を生かす方法でも、最も手間がかかるときの上限は O(n log n) です。どの列から合わせるか決めて同じ札を何度も書き戻すのを抑え、整っている部分はそのまま使います。',
 ]};
}
