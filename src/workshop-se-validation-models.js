import { changingConditions, measurement } from './workshop-measurements.js';

export function seatOutcome(free,requested,confirmed=false) {
 if(confirmed)return {reason:'前の印を返した',free,path:'以前の受付'};
 if(!Number.isInteger(requested)||requested<1)return {reason:'人数を確かめてほしい',free,path:'人数の検査'};
 if(requested>free)return {reason:'席が足りない',free,path:'残席の検査'};
 return {reason:'受付の印を返した',free:free-requested,path:'申込の確定'};
}
const labels = (cases)=>Object.fromEntries(Object.entries(cases).map(([key,[label]])=>[key,label]));

const levels={
 rule:['残席を更新する道具だけを試す',1,1,false,'残席を記す部品の返事'],
 desk:['窓口から帳面へ札を渡して試す',1,1,false,'窓口の返事と帳面の残りの数'],
 all:['旅人が申し込み、閉じて開き直す',0,1,true,'受付の印と開き直した帳面'],
};
const level = measurement('残席の計算だけを試す、窓口から帳面への受け渡しを試す、旅人が初めから最後まで使う。どの場面の控えが得られるか、三つの試しを用意しよう。',
 [['level','試す仕事',labels(levels)]],({level})=>{
  const [,free,requested,confirmed,target]=levels[level];
  const outcome=seatOutcome(free,requested,confirmed);
  return [['確かめた範囲',target],['返事と残席',outcome.reason+'。残り'+outcome.free+'席']];
 },Object.keys(levels).map(level=>({level})));
const objectives={
 acceptance:['初めて来た旅人が次の舟を自分で探す','広場の札から、三人中二人が案内の道を選んだ'],
 regression:['次の舟の案内を足した窓口で、昨日の印を読み直す','昨日の印をそのまま読めて、残席を二度減らさなかった'],
};
const purpose = measurement('舟の窓口を引き渡す前に、旅人が用件を済ませられるかと、前から使えたことが変わっていないかを調べます。違う二つの控えを開こう。',
 [['purpose','窓口で試すこと',labels(objectives)]],({purpose})=>[['試して分かったこと',objectives[purpose][1]]],
 Object.keys(objectives).map(purpose=>({purpose})));

const starts={
 blank:['まだ渡していない一席の申込',2,false],
 sold:['満員の便に渡す一席の申込',0,false],
 saved:['一席を取った印があり、同じ札を渡す',1,true],
};
const state = measurement('旅人の札は、窓口へ渡す前と、受け付けた後で扱いが違います。どの札を渡すと、返事と残席がどう変わるか確かめよう。',
 [['state','札を渡す前の様子',labels(starts)]],
 ({state})=>{
  const [,free,confirmed]=starts[state];
  const result=seatOutcome(free,1,confirmed);
  return [['窓口の返事',result.reason],['残った席',result.free+'席']];
 },Object.keys(starts).map(state=>({state})));
const counts={one:['1席',1],edge:['2席',2],zero:['0席',0],over:['3席',3]};
const boundary = measurement('二席の空きに、違う数を書いた四枚の札を一枚ずつ渡します。何席まで受けられるかと、受け付けられない時に残席が変わらないかを見よう。',
 [['count','札に書いた人数',labels(counts)]],
 ({count})=>{
  const outcome=seatOutcome(2,counts[count][1]);
  return [['返事',outcome.reason],['残席',outcome.free+'席']];
 },Object.keys(counts).map(count=>({count})));

const layout={wide:['広い案内台'],narrow:['狭い案内台']};
const inputs={pointer:['指して札を選ぶ'],key:['順送りの鍵で札を選ぶ']};
const combinations=measurement('新しい窓口と、昨日の控えを持った窓口を試す予定です。広い台と狭い台で、指で選ぶ方法と鍵で選ぶ方法を組み合わせよう。',
 [['screen','窓口の幅',labels(layout)],['input','札の選び方',labels(inputs)]],
 ({screen,input})=>[['用意した窓口',layout[screen][0]],['確かめる操作',inputs[input][0]],
  ['確認する位置',screen==='narrow'?'案内を開いた後に全部の札が見えるか':'返事と残席を同時に読めるか'],
  ['試し方',input==='key'?'札を順に選び、決める鍵で開く':'必要な札を指して開く']],
 [{screen:'wide',input:'pointer'},{screen:'narrow',input:'pointer'},{screen:'narrow',input:'key'},{screen:'wide',input:'key'}]);

const cards={
 new:['新しく申し込む。二席空き、二席希望',2,2,false],
 saved:['昨日の申込を、控えからもう一度開く',0,2,true],
 sold:['満員の便へ一席を頼む',0,1,false],
 invalid:['二席空き、人数の代わりに屋号がある',2,'花屋',false],
};
const matrix = measurement('違う窓口で一枚ずつ札を開き、昨日の印を読む、二席とも取る、満員で断る、人数が書いていない時を比べましょう。',
 [['card','試す札',labels(cards)]],({card})=>{
  const [,free,count,confirmed]=cards[card];
  const outcome=seatOutcome(free,count,confirmed);
  return [['返事',outcome.reason],['残席',outcome.free+'席'],['今読める次の案内',card==='sold'?'次の便を案内する':'確認した用件を表示する']];
 },Object.keys(cards).map(card=>({card})));

const versions={
 old:['古い合計の道具',cargo=>cargo.length?cargo.reduce((total,value)=>total+value):null],
 fixed:['最初の値を0にした道具',cargo=>{let count=0;for(const weight of cargo)count+=weight;return count;}],
 tidy:['返す順だけを読みやすくした道具',cargo=>cargo.reduce((total,value)=>total+value,0)],
};
const manifestCases=[
 ['空の帳面',[],0],['3石と4石の帳面',[3,4],7],
];
function testTotals({version,newLimit=false}){
 const [,compute]=versions[version];
 const examples=newLimit?[...manifestCases,['上限の10石の帳面',[10],10]]:manifestCases;
 const outputs=examples.map(([label,weights,expected])=> {
  const actual=compute(weights);
  return {label,actual,expected};
 });
 return outputs.map(({label,actual,expected})=>[label,
  actual===null?`合計を出せませんでした（この帳面の合計は${expected}石です）`:
   actual===expected?`荷物の重さは合計${actual}石で、帳面と合っています`:
    `道具が出した合計は${actual}石ですが、この帳面の合計は${expected}石です`,
 ]);
}
const repeats = measurement('空の帳面は0、3石と4石を足すと7です。同じ二冊を修理前、直した後、書き方を整えた後に渡し、先に決めた答えが読めるか確かめよう。',
 [['version','調べる道具',labels(versions)]],testTotals,Object.keys(versions).map(version=>({version})));
const addCase = measurement('新しい棚では荷物の上限を10石に決めました。新しい札が加わっても空といつもの重さの試しを残し、同じ道具で見比べよう。',
 [['set','工房で使う試しの束',{old:'空といつもの荷物の二件',extra:'今までに加え、10石ちょうども試す'}]],
 ({set})=>testTotals({version:'tidy',newLimit:set==='extra'}),
 [{set:'old'},{set:'extra'}]);

export const seValidationModels={
 'workshop-choose-unit-integration-system-acceptance-and-regression-testing':changingConditions([level,purpose]),
 'workshop-generate-tests-from-a-ferry-reservation-state-model-and-boundaries':changingConditions([state,boundary]),
 'workshop-build-a-test-matrix-with-valid-boundary-and-restored-reservation-data':changingConditions([combinations,matrix]),
 'workshop-automatically-repeat-a-test-first-cycle-when-a-manifest-changes':changingConditions([repeats,addCase]),
};
