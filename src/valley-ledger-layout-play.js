import {attributeClosure} from './fd-closure.js';
import {joinOriginal,joinPlans,joinProjection} from './join-dependency.js';
import {anomalyRun} from './ledger-anomalies.js';
import {multiJoin} from './multivalued.js';
import {parcelAttributes,parcelClosure} from './valley-ledger-keys.js';
import {parcelLayout,parcelLayoutCards,parcelLayoutRows,shelfLayout,shelfLayoutCards} from './valley-ledger-normalization.js';
import {changingConditions,measurement} from './workshop-measurements.js';

const count=mask=>[...mask.toString(2)].filter(bit=>bit==='1').length;
const nameMask=(columns,mask)=>columns.filter(([bit])=>mask&bit).map(([,name])=>name).join('・');
const numberOptions=values=>Object.fromEntries(values.map((value,i)=>[i,value]));
const parcelSets=[['札番号',1],['村番号',2],['村番号と薬草',6]];
const decisions={safe:'帳面を直せた',inconsistent:'同じ講座に二つの名前が残った',blocked:'登録者がいないので書けない',lost:'講座の記録も消えた'};
const changes={update:'星の講座を「星読み」に改名',insert:'誰も申し込んでいない月の講座を追加',delete:'太陽の講座で最後の申込を取り消す'};
const anomalies=measurement('谷で講座を開きます。講座と申込を同じ帳面に書く場合と、一冊ずつ分けた場合で、名前を直す、新しく作る、最後の申込を消す仕事を試そう。',
 [['mode','書き方',{combined:'一冊に書く',split:'講座と申込を別に書く'}],['change','帳面に頼む仕事',changes]],
 ({mode,change})=>{
  const result=anomalyRun(mode,change);
  return [['結果',decisions[result.outcome]],['その後の控え',(result.courses??result.rows).join(' ／ ')]];
 },Object.keys(changes).flatMap(change=>[{mode:'combined',change},{mode:'split',change}]));
const herbs=[['薄荷',5],['セージ',2]];
const atomic=measurement('東の村に薄荷５束とセージ２束が届きます。二つをひとまとめに書く場合と、一行ずつに書く場合で、セージの束数だけを一欄から読めるか比べよう。',
 [['rows','帳面の書き方',{joined:'二つを同じ欄に書く',single:'薬草一種類に一行を使う'}]],
 ({rows})=>{
  const page=rows==='joined'?[[herbs.map(([name])=>name),herbs.map(([,amount])=>amount)]]:herbs;
  const found=page.find(([name])=>name==='セージ');
  return [['帳面',page.map(row=>row.join('：')).join(' ／ ')],['セージの束数',found?found[1]+'束':'一欄では読めない']];
 },[{rows:'joined'},{rows:'single'}]);
const keys=measurement('見たい配達が一つに決まるなら、札の残りの欄も読み出せます。村番号だけを手がかりにする場合と、別の欄も使う場合を試そう。',
 [['find','手がかりにする欄',numberOptions(parcelSets.map(([name])=>name))]],
 ({find})=>{
  const [name,mask]=parcelSets[Number(find)],found=parcelClosure(mask);
  return [['手がかり',name],['決まる欄',nameMask(parcelAttributes,found)],['配達が一つに決まるか',found===31?'決まる':'決まらない']];
 },parcelSets.map((_,find)=>({find})));
const townNames=measurement('小さな控えには、札番号、村番号、村名の三つだけを書きます。村名は村の一覧から引けます。札番号を開いた時に、どんな順で村名が分かるか追ってみよう。',
 [['lookup','最初に使う欄',{ticket:'札番号',village:'村番号',name:'村名'}]],
 ({lookup})=>{
  const columns=[[1,'札番号'],[2,'村番号'],[4,'村名']];
  const start={ticket:1,village:2,name:4}[lookup];
  const first=attributeClosure(start,[{left:1,right:2}]);
  const next=attributeClosure(first,[{left:2,right:4}]);
  return [['札の控えを引いて分かる欄',nameMask(columns,first)],['村の一覧も引いて分かる欄',nameMask(columns,next)]];
 },['ticket','village','name'].map(lookup=>({lookup})));
const parcelBooks=measurement('配達台帳を二冊に写して、一緒に書かれた欄を手がかりに元へ戻します。組合せを選び、元にない配達が混ざるか、同じ約束をすべて守れるかも見よう。',
 [['layout','二冊への分け方',numberOptions(parcelLayoutCards)]],
 ({layout})=>{
  const i=Number(layout),rules=parcelLayout(i),rows=parcelLayoutRows(i);
  return [['二冊に共通する欄',nameMask(parcelAttributes,rules.shared)],['帳面を合わせた行',rows.joined.length+'行'],
   ['元にはない配達',rows.spurious.length?rows.spurious.map(row=>row.join('・')).join(' ／ '):'なし'],
   ['二冊を別々に読めば全ての約束を確かめられるか',rules.missing.length?'確かめられない約束がある':'全て確かめられる']];
 },parcelLayoutCards.map((_,layout)=>({layout})));
const shelves=measurement('村・薬草・棚を並べた帳面です。一つの棚には一種類の薬草だけを置きます。どの欄から始めると他の欄が分かるか、帳面を引いてみよう。',
 [['lookup','手がかりにする欄',{shelf:'棚',villageHerb:'村と薬草',villageShelf:'村と棚'}]],
 ({lookup})=>{
  const start={shelf:4,villageHerb:3,villageShelf:5}[lookup];
  return [['帳面で分かる欄',nameMask([[1,'村'],[2,'薬草'],[4,'棚']],attributeClosure(start,[{left:3,right:4},{left:4,right:2}],7))]];
 },['shelf','villageHerb','villageShelf'].map(lookup=>({lookup})));
const shelfBooks=measurement('棚の置き方も二冊へ分けます。どの欄を共通にすると、元にない組が混ざらずに元へ戻せるだろう。二冊を別々に調べられるかも確かめよう。',
 [['layout','二冊への分け方',numberOptions(shelfLayoutCards)]],
 ({layout})=>{
  const result=shelfLayout(Number(layout));
  return [['二冊に共通する欄',result.names(result.shared)],['元の行だけに戻せるか',result.lossless?'戻せる':'余分な組が入りうる'],
   ['別々に調べられない約束',result.missing.map(({left,right})=>result.names(left)+'から'+result.names(right)+'が決まる').join('、')||'なし']];
 },shelfLayoutCards.map((_,layout)=>({layout})));

const herbRules={free:'どの草でも二つの村へ届ける',paired:'草によって届ける村が決まる'};
function readJoined(before,after){
 return [['元の台帳',count(before)+'組'],['二冊以上を合わせた台帳',count(after)+'組'],
  ['元にない組',count(after&~before)+'組']];
}
const independent=measurement('薬師が採る草と、配達する村を二冊の台帳に分けます。どの草でも渡せる場合と、草によって村が決まる場合で、元にない配達が増えるか調べよう。',
 [['rule','草と届け先の約束',herbRules]],
 ({rule})=>{
  const mask=rule==='free'?15:9;
  return readJoined(mask,multiJoin(mask));
 },[{rule:'free'},{rule:'paired'}]);
const fourth=measurement('ある薬師は二種類の草を採り、二つの村へどちらも届けます。草と村を一枚ずつ組にして書く場合と、採る草と行く村を別々に書く場合を比べよう。',
 [['layout','帳面の書き方',{one:'草・村の組を一冊に書く',two:'草と村を別々に書く'}]],
 ({layout})=>{
  const mask=multiJoin(15);
  const rows=[0,1,2,3].filter(index=>mask&(1<<index)).map(index=>[index>>1,index%2]);
  const herbs=new Set(rows.map(([herb])=>herb)).size;
  const villages=new Set(rows.map(([,village])=>village)).size;
  return [['薬師の草と村を合わせた組',rows.length+'組'],['控えの行数',layout==='one'?rows.length+'行':'草 '+herbs+'行、村 '+villages+'行'],
   ['「どの村に行くか」を書く回数',(layout==='one'?rows.length:villages)+'回']];
 },[{layout:'one'},{layout:'two'}]);
const fifth=measurement('薬師、商人、村の三者で配達を頼む台帳を分けます。二者同士はどの組で約束していたか、残す控えを選び、元にない配達が増えないか調べよう。',
 [['plan','残す二者同士の控え',Object.fromEntries(Object.entries(joinPlans).map(([id,item])=>[id,item.name]))]],
 ({plan})=>readJoined(joinOriginal,joinProjection(joinOriginal,plan)),
 Object.keys(joinPlans).map(plan=>({plan})));
const last=measurement('別の谷では、二者同士がみんな約束していても、三者が同時に配達できない組があります。今までの帳面と見比べて、二者の控えを全部残せば足りるか確かめよう。',
 [['rule','三者の帳面',{before:'前の谷の帳面',omission:'一組は三者で約束していない帳面'}]],
 ({rule})=>{
  const mask=rule==='before'?joinOriginal:127;
  return readJoined(mask,joinProjection(mask,'all'));
 },[{rule:'before'},{rule:'omission'}]);

export const valleyLedgerLayoutPlay={
 'valley-ledger-normalization':changingConditions([anomalies,atomic,keys,townNames,parcelBooks,shelves,shelfBooks]),
 'valley-further-normal-forms':changingConditions([independent,fourth,fifth,last]),
};
