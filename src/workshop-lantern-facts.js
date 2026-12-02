export class Lantern {
 #lit;
 constructor(place,lit){
  this.place=place;
  this.#lit=lit;
 }
 isLit(){return this.#lit;}
 extinguish(){this.#lit=false;}
}
const lanterns=[new Lantern('橋',true),new Lantern('森',true),new Lantern('門',false)];
export const permits=new Set(['橋','門']),closed=new Set(['門']);
export const litFacts=(lights=lanterns)=>new Set(lights.filter(lantern=>lantern.isLit()).map(lantern=>lantern.place));
export const open=facts=>[...facts].filter(place=>permits.has(place)&&!closed.has(place));
const show=results=>[...results].join('、')||'なし';
const initial=litFacts();
const first={
 caption:'物の状態を事実として渡し、規則で通れる道を調べる',
 columns:['道','灯りの事実','許可の事実','閉鎖の事実','通行を導ける'],
 rows:lanterns.map(({place})=>[
  place,...[initial.has(place),permits.has(place),closed.has(place),open(initial).includes(place)].map(ok=>ok?'はい':'いいえ'),
 ]),
};
lanterns[0].extinguish();
const updated=litFacts();
const synchronization={
 caption:'物の状態を変更した直後と、事実を更新した後',
 columns:['時点','実際に点灯する場所','推論側にある点灯の事実','通行を導ける道'],
 rows:[
  ['作業前',show(initial),show(initial),show(open(initial))],
  ['橋の灯りを消した直後',show(updated),show(initial),show(open(initial))],
  ['記録を更新した後',show(updated),show(updated),show(open(updated))],
 ],
};
const responsibilities={
 caption:'どちらの方式がどの仕事を引き受けるか',
 columns:['仕事','使う仕組み','情報'],
 rows:[
  ['灯りの状態を操作','Lantern のメソッド','道ごとの点灯'],
  ['点灯位置を渡す','状態を読み出し、事実を作る','lit(場所)'],
  ['通行できる道を問い合わせ','辺の条件を表す規則','lit、permit、closed'],
 ],
};
function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
export const workshopLanternFactsTrials={
 role:step([
  '論理の通行規則を各灯りの中に複製し、許可証や閉鎖も灯りで管理します。',
  '灯りの状態はオブジェクトで持ちます。点灯している場所を事実として渡し、通行条件は規則に置きます。',
  '論理の規則で推論すれば、灯りが消えたかをオブジェクトに確認する必要は一度もありません。',
 ],1,[
  '点灯を操作する役と、各関係を組み合わせて問い合わせる役を分けます。',
  '状態を扱うオブジェクトと、条件から答えを導く論理を接続できました。',
  '点灯した場所の事実は、状態を読み取って受け取ります。',
 ],responsibilities),
 rule:step([
  '点灯の事実と許可証があり、閉鎖が記録されていない橋が通れます。',
  '点灯する場所なら通れるので、橋と森が通れます。',
  '許可証がある場所なら通れるので、橋と門が通れます。',
 ],0,[
  '異なる場所の三つの条件を同じ道の名前で照合しました。',
  '森には許可証の記録がありません。',
  '門は閉鎖され、灯りもついていません。',
 ],first),
 update:step([
  '橋の灯りを消すと、事実を読み直さなくても推論結果が更新されます。',
  '橋の灯りが消えると門に点灯の事実が足され、通行可能になります。',
  '状態だけ変更すると推論側には前の橋の事実が残ります。点灯の記録を更新した後は通行できる道がありません。',
 ],2,[
  'この例では点灯の事実は読み取った時点の写しです。',
  'この処理で状態を変えたのは橋だけです。',
  '対象に対する操作と、その結果を推論側へ渡す時点を区別できました。',
 ],synchronization),
};
