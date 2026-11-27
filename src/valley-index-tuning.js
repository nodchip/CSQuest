import {coveringResult} from './covering-index.js';
import {denormResult} from './denormalization.js';

export const includedColumnCards=[
 '種類と値段を鍵にして、品名も索引に載せる',
 '種類と値段を鍵にして、村名も索引に載せる',
 '品名だけを索引に載せる',
];
export const visibilityPageCards=['０頁','１頁','２頁'];
export const indexWorkloadCards=[
 '追加の索引は作らない',
 '種類 → 値段の索引に品名を載せる',
 '種類 → 値段と、値段 → 種類の２冊の索引に品名を載せる',
];
export const copyingChoiceCards=[
 '村名は村台帳で管理し、注文一覧を読むときに結合する',
 '注文にも村名を写し、村名を変更するときは全部の写しを更新する',
 '注文にも村名を写し、村台帳だけを更新する',
];
export const copyingUpdateCards=[
 '村台帳だけを更新する',
 '村台帳と最初の１件の写しを更新する',
 '村台帳と２件の写しを一つの取引で更新する',
];

const oneCard={ok:false,lines:['試す札を１枚選びましょう。']};
const workload={
 reads:[6,6,2],
 mixed:[6,1,4],
 writes:[1,1,8],
};
const accessCosts=[
 [4,4,1],
 [1,4,2],
 [1,1,3],
];
export function tuningCosts(profile){
 const [specific,byPrice,inserts]=workload[profile];
 return accessCosts.map(([specificPages,pricePages,insertPages])=>{
  const reads=specific*specificPages+byPrice*pricePages;
  const writes=inserts*insertPages;
  return {reads,writes,total:reads+writes};
 });
}

export function denormalizationCosts(){
 const separate=denormResult('separate',1),copied=denormResult('copied',7);
 return [separate,copied].map(({readRows,writes})=>({
  reads:12*readRows,writes:2*writes,total:12*readRows+2*writes,
 }));
}

export function runCoveringDesign(choice){
 if(choice.length!==1)return oneCard;
 const [index]=choice,covering=coveringResult('coverVisible'),base=coveringResult('baseVisible');
 const required=[
  '種類・値段で候補を探し、そのまま品名も返せます。',
  '索引に村名を載せても、注文に必要な品名は台帳を読んで取ります。',
  '品名の索引だけでは、種類と値段による絞り込みを索引の中で行えません。',
 ];
 return {ok:index===0,lines:[
  required[index],
  '返す品名は '+covering.names.join('・')+'。通常の索引では台帳を '+base.heapPages.length+
   ' 頁読みます。３列がそろい、可視性を確認済みなら台帳は '+covering.heapPages.length+' 頁です。',
  'PostgreSQL では種類と値段を検索の鍵にし、INCLUDE (name) で品名だけを載せる指定ができます。',
 ]};
}

export function runCoveringVisibility(choice){
 if(choice.length!==1)return oneCard;
 const {heapPages,names}=coveringResult('coverPartial');
 return {ok:choice[0]===heapPages.length,lines:[
  '品名は '+names.join('・')+'。索引に品名がそろっています。',
  'PostgreSQL の可視性マップで全行が見えると分かる頁は、台帳を読み直さずに済みます。',
  '更新で可視性の印が外れた '+heapPages.join('・')+' は元の台帳で確かめるので '+heapPages.length+' 頁を読みます。印がないだけでは、行が見えるかどうかは決まりません。',
 ]};
}

export function runIndexWorkload(choice,profile){
 if(choice.length!==1)return oneCard;
 const costs=tuningCosts(profile),selected=costs[choice[0]],least=Math.min(...costs.map(cost=>cost.total));
 return {ok:selected.total===least,lines:[
  ...costs.map((cost,index)=>indexWorkloadCards[index]+'。読取り '+cost.reads+' 頁、書込み '+cost.writes+' 頁、合計 '+cost.total+' 頁。'),
  '選んだ構成は合計 '+selected.total+' 頁。この作業で最も少ないのは '+least+' 頁です。',
  '索引があれば条件に合う頁を早く探せます。新しい行を書き込むときは、追加の索引にも記録します。',
 ]};
}

export function runCopyingChoice(choice){
 if(choice.length!==1)return oneCard;
 const [method]=choice,[separate,copied]=denormalizationCosts();
 return {ok:method===1,lines:[
  '村台帳と結合する方式は読取り '+separate.reads+' 行、書込み '+separate.writes+' 行、合計 '+separate.total+' 行です。',
  '村名を写して一覧を直接読む方式は読取り '+copied.reads+' 行、書込み '+copied.writes+' 行、合計 '+copied.total+' 行です。',
  method===2?'村台帳だけを変えると注文に古い名前が残ります。費用が少なくても条件を満たしません。':
   'この回数なら、写しを更新する費用を含めても、結合を省くほうが少なく済みます。村名の変更が多いと利点は小さくなります。',
 ]};
}

export function runCopyingUpdate(choice){
 if(choice.length!==1)return oneCard;
 const result=denormResult('copied',[1,3,7][choice[0]]);
 return {ok:result.updated,lines:[
  '村台帳の名前　'+result.master+'。注文１　'+result.orders[0]+'。注文２　'+result.orders[1]+'。',
  result.consistent?'村台帳と両方の写しで名前が一致します。':'変更していない写しに古い名前が残っています。',
  '村台帳とすべての写しを一つの取引で更新し、途中で失敗したらまとめて取り消します。',
 ]};
}
