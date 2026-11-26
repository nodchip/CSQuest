import {bucketIndex} from './bucket-sort.js';
import {countingLastSlot} from './counting-sort.js';
import {decimalDigit} from './radix-sort.js';
import {traceInsertionWork} from './archive-sort-work.js';

export const countingDistributionCards=[
 '番号ごとの個数を数え、そこまでの合計から最後の空き位置を求める',
 '到着した順と逆に札を取り、最後の空き位置から置く',
 '到着した順に札を取り、最後の空き位置から置く',
];
export const radixDistributionCards=[
 '一の位、十の位の順に仕分ける',
 '十の位、一の位の順に仕分ける',
 '同じ桁の札は、直前の並びの順を保つ',
 '同じ桁の札は、直前の並びと逆の順にする',
];
export const bucketDistributionCards=[
 '札を値の範囲で分け、箱の中を整列し、範囲の小さい順に集める',
 '札を値の範囲で分け、箱の中は到着順のままで集める',
];
export const distributionCostCards=[
 '計数整列では、札が少なくても番号の範囲が広いほど計数欄が増える',
 '基数整列では、使う桁が増えると仕分けを繰り返す回数が増える',
 'バケット整列では、札が一つの箱に集中すると、箱の中を並べる手間が増えうる',
 '３つの方法とも、番号や並びに関係なく、いつも札の枚数だけで手間が決まる',
];

const valueOf=card=>card.value;
const numbered=values=>values.map(value=>({value,id:String(value)}));
const show=cards=>cards.map(({id})=>id).join('・')||'空';
const sameSet=(selection,expected)=>selection.length===expected.length&&expected.every(card=>selection.includes(card));

export function countAndPlace(cards,keyCount,key=valueOf,fromEnd=true){
 const boundaries=Array(keyCount).fill(0);
 for(const card of cards)boundaries[key(card)]++;
 const counts=[...boundaries];
 for(let i=1;i<keyCount;i++)boundaries[i]+=boundaries[i-1];
 const cumulative=[...boundaries],items=Array(cards.length);
 const input=fromEnd?[...cards].reverse():cards;
 for(const card of input){
  const value=key(card),slot=countingLastSlot(boundaries,value);
  items[slot]=card;
  boundaries[value]--;
 }
 return {counts,cumulative,items};
}

export function traceRadixCards(cards,places,stable=true){
 const stages=[];
 for(const place of places){
  cards=countAndPlace(cards,10,card=>decimalDigit(card.value,place),stable).items;
  stages.push(cards);
 }
 return stages;
}

export function traceBuckets(cards,numBuckets,width,sortInside=true){
 const buckets=Array.from({length:numBuckets},()=>[]);
 for(const card of cards)buckets[bucketIndex(card.value,width)].push(card);
 const results=buckets.map(bucket=>sortInside?traceInsertionWork(bucket):{items:bucket,comparisons:0});
 return {sizes:buckets.map(bucket=>bucket.length),items:results.flatMap(result=>result.items),
  comparisons:results.reduce((sum,result)=>sum+result.comparisons,0)};
}

export function runCountingDistribution(selection){
 if(selection.length!==2||!selection.includes(0))return {ok:false,lines:['置き場の求め方と、札を取る順を１つずつ選びましょう。']};
 const cards=[{id:'2A',value:2},{id:'0A',value:0},{id:'2B',value:2},{id:'1',value:1},{id:'0B',value:0}];
 const fromEnd=selection.includes(1);
 const trial=countAndPlace(cards,3,valueOf,fromEnd);
 return {ok:fromEnd,lines:[
  `元の札 ${show(cards)}。０・１・２の個数は ${trial.counts.join('・')}。そこまでの累積数は ${trial.cumulative.join('・')}。`,
  `最後の空き位置へ置いた結果は ${show(trial.items)}。`,
  fromEnd?'同じ番号は、後から来た札から右側へ置きました。':'先に来た札を右側へ置いたため、同じ番号の到着順が逆になりました。',
 ]};
}

export function runRadixDistribution(selection){
 if(selection.length!==2||selection.includes(0)===selection.includes(1))return {ok:false,lines:['桁を調べる順と、同じ桁だった札の置き方を１つずつ選びましょう。']};
 const cards=[...numbered([21,12]),{id:'11A',value:11},{id:'11B',value:11},...numbered([22])];
 const first=selection.includes(0)?0:1,stable=selection.includes(2);
 const [stage,output]=traceRadixCards(cards,[first,1-first],stable);
 const expected=first===0&&stable;
 return {ok:expected,lines:[
  `元の札 ${show(cards)}。最初の仕分け ${show(stage)}。次の仕分け ${show(output)}。`,
  expected?'一の位の順を保ったまま十の位でまとめ、番号順になりました。':'番号順または同じ番号の到着順を保てませんでした。最後の仕分けで、先に整列した順がどうなったか確認しましょう。',
 ]};
}

const balanced=numbered([20,10,45,30,70,55,95,80]);
const crowded=numbered([24,21,18,15,12,9,6,3]);

export function runBucketDistribution(selection){
 if(selection.length!==1)return {ok:false,lines:['箱に分けたあとの方法を１つ選びましょう。']};
 const sortInside=selection.includes(0);
 const lines=[balanced,crowded].map(cards=>{
  const {sizes,comparisons,items}=traceBuckets(cards,4,25,sortInside);
  return `元の札 ${show(cards)}。箱ごとの枚数 ${sizes.join('・')}。箱の中で ${comparisons} 回比較。集めた順 ${show(items)}。`;
 });
 return {ok:sortInside,lines:[...lines,sortInside?'８枚が一つに集中すると、その箱で逆順の８枚すべてを並べることになりました。':'値の範囲で分けた箱の中にも、逆順の札が残っています。']};
}

export function runDistributionCosts(selection){
 const short=countAndPlace(numbered([1,2,1,0]),3);
 const wide=countAndPlace(numbered([1,999,1,0]),1000);
 const places=Array.from({length:3},(_,i)=>i);
 const passes=traceRadixCards(numbered([1,999,1,0]),places);
 return {ok:sameSet(selection,[0,1,2]),lines:[
  `計数整列では、同じ４枚でも 0〜2 なら ${short.counts.length} 欄、0〜999 なら ${wide.counts.length} 欄を用意します。札が n 枚、番号の範囲が k 欄なら、手間は O(n+k) です。`,
  `10 種類の数字を使う基数整列なら、３桁の場合は ${passes.length} 回の仕分けを各10欄で行います。桁数を d、一桁で使う数字の種類を b とすると、手間は O(d(n+b)) です。`,
  '挿入ソートを使うバケット整列は、札が独立に均等な確率で n 個の箱に入るなら、期待する手間は Θ(n) です。逆順の札が一つに集中する場合は Θ(n²) になります。',
 ]};
}
