import { changingConditions, measurement } from './workshop-measurements.js';

const sources={
 printed:['船着き場で配った手順と、工房の控え','前の窓口を載せた紙を二枚見つけた。持ち帰った写しの数は分からない'],
 counts:['一月分の、前の入口を使った回数の集計','普段の日は0、祭りの準備の日は3回。名前は控えない'],
 help:['窓口に残した移行のお知らせと、相談の帳面','新しい窓口の使い方を渡した。相談がない人も使えているかは分からない'],
};
const adoption=measurement('古い窓口を閉じたいそうです。配った紙、今月の回数、相談に来た人の控えを開き、誰がまだ来るかどこまで分かるか読みましょう。',
 [['source','読む控え',Object.fromEntries(Object.entries(sources).map(([key,[label]])=>[key,label]))]],
 ({source})=>[['今わかること',sources[source][1]]],Object.keys(sources).map(source=>({source})));
const phasing=measurement('祭りの日だけ来る旅人もいるので、普通の日に来なかったことだけで窓口を閉められません。三つの控えを渡された時に、次に調べることを選ぼう。',
 [['report','見つかった控え',{paper:'市に配った紙には、古い窓口が載っていた',few:'普段は来ないが祭りの前に三回だけ来た',ready:'手引きを直し、新しい窓口と相談先を試した'}]],
 ({report})=>[['次に決めること',{paper:'新しい窓口が開ける手引きを用意する',
  few:'祭りを含む期間で、古い窓口の来客数を確かめる',
  ready:'閉める日と、閉めた後に困った時の連絡先・戻し方を届ける'}[report]]],
 [{report:'paper'},{report:'few'},{report:'ready'}]);

const conditions={
 untouched:['席が二つ空いている',2,0], one:['一席をすでに受け付けた',1,1], full:['満員の便',0,2],
};
export const nextState = ({free,booked},action)=>{
 if(action==='book'&&free>0)return {free:free-1,booked:booked+1,accepted:true};
 if(action==='cancel'&&booked>0)return {free:free+1,booked:booked-1,accepted:true};
 return {free,booked,accepted:false};
};
export const fits = ({free,booked})=>free>=0&&booked>=0&&free+booked===2;
export function explore(){
 const initial={free:2,booked:0};
 const key=state=>state.free+':'+state.booked;
 const pending=[initial],visited=new Map([[key(initial),initial]]);
 while(pending.length){
  const current=pending.shift();
  for(const action of ['book','cancel']){
   const next=nextState(current,action);
   if(next.accepted&&!visited.has(key(next))){
    visited.set(key(next),next);
    pending.push(next);
   }
  }
 }
 return [...visited.values()];
}
const proofKinds=measurement('残席と申込の合計が二席を保つか確かめます。窓口の決まりを読む、印の札を渡す、手順を繰り返して出会える残席を数える三つを比べよう。',
 [['view','今から確かめること',{rule:'予約と取り消しをした時の決まりを読む',one:'空いている窓口に一枚の札を渡す',all:'受け付けと取り消しで成り立つ席数をすべて調べる'}]],
 ({view})=>{
  if(view==='rule')return [['確かめ方','空席と受け付けの合計、取り消す条件を読む']];
  if(view==='one'){
   const result=nextState({free:2,booked:0},'book');
   return [['空席と受け付けの数',result.free+'席と'+result.booked+'席']];
  }
  const states=explore();
  return [['調べた席の組合せ',states.length+'通り'],['約束を守った組合せ',states.filter(fits).length+'通り']];
 },[{view:'rule'},{view:'one'},{view:'all'}]);
const model=measurement('広場の模型には二席あります。席を取れるかと、もう取った席を取り消せるかを確かめ、三つの空き方で二つを足した値を読みましょう。',
 [['case','模型の席',Object.fromEntries(Object.entries(conditions).map(([key,[label]])=>[key,label]))]],
 ({case:stage})=>{
  const [,free,booked]=conditions[stage];
  return [['空席と受け付けの合計',free+booked+'席'],
   ['空席と受け付けの内訳',free+'席と'+booked+'席'],
   ['申し込めるか',nextState({free,booked},'book').accepted?'できる':'できない'],
   ['取り消せるか',nextState({free,booked},'cancel').accepted?'できる':'できない']];
 },Object.keys(conditions).map(stage=>({case:stage})));

const actionField=['action','窓口へ渡す札',{book:'新しく一席を頼む',cancel:'印を一枚取り消す'}];
const stateField=['state','窓口の席',Object.fromEntries(Object.entries(conditions).map(([key,[label]])=>[key,label]))];
function move({state,action}){
 const [,free,booked]=conditions[state];
 const result=nextState({free,booked},action);
 return [['窓口の返事',result.accepted?'札を受け付けた':'札を返した'],
  ['空席と受け付けの内訳',result.free+'席と'+result.booked+'席'],
  ['両方の数を足すと',result.free+result.booked+'席']];
}
const after=measurement('舟の空き方を選び、一席を頼む札と取り消す札を渡します。受け付ける条件と、印を押した後に残る二つの数を比べよう。',
 [stateField,actionField],move,[{state:'untouched',action:'book'},{state:'untouched',action:'cancel'},
  {state:'full',action:'cancel'},{state:'full',action:'book'}]);
const conserve=measurement('一席ずつ空きと受け付けがある状態で、どちらの札も渡せます。どの方向に動かしても、二つを足すと舟の席数のままか確かめよう。',
 [actionField],({action})=>move({state:'one',action}),[{action:'book'},{action:'cancel'}]);

export const seFormalFerry={
 'workshop-find-possible-unknown-consumers-before-retiring-a-legacy-interface':changingConditions([adoption,phasing]),
 'workshop-combine-reviews-executable-tests-and-model-checking-to-assess-reliability':changingConditions([proofKinds,model]),
 'workshop-check-preconditions-and-postconditions-for-booking-and-cancellation':changingConditions([after,conserve]),
};
