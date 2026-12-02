export const parcels=[1,2,3,4,5,6,7,8];
export const sum=items=>items.reduce((a,b)=>a+b,0);
export function divide(items,size){
 const groups=[];
 for(let i=0;i<items.length;i+=size)groups.push(items.slice(i,i+size));
 return groups;
}
const communication={
 caption:'一通あたり固定3、一件あたり1の伝達費用を仮定する',
 columns:['一通に入れる件数','必要な往復','最初の便が届く時刻','八件を送り終える時刻','確認の合計'],
 rows:[1,4,8].map(size=>{
  const packets=divide(parcels,size);
  const ticks=packets.map(group=>3+group.length);
  return [String(size),String(packets.length),String(ticks[0]),String(sum(ticks)),String(sum(packets.flat()))];
 }),
};
const tasks=[6,6,1,1,1,1,1,1];
export function workers(size){
 const times=[0,0];
 for(const pieces of divide(tasks,size)){
  const next=times[0]<=times[1]?0:1;
  times[next]+=2+sum(pieces);
 }
 return times;
}
const distribution={
 caption:'二人に順に仕事を渡し、一組を受け取るたびに準備2を使う',
 columns:['一組の最大件数','仕事の組数','一人目の終了','二人目の終了','全体の終了'],
 rows:[1,2,4,8].map(size=>{
  const parts=divide(tasks,size),finish=workers(size);
  return [size,parts.length,...finish,Math.max(...finish)].map(String);
 }),
};
const costs={
 caption:'目的に合わせ、費用と作業の偏りの両方を比べる',
 columns:['費用の見方','小さい組','大きい組'],
 rows:[
  ['伝達の固定費用','何回も払う','まとめて回数を減らせる'],
  ['最初に使える結果','早い小さな結果を出せる','組が届くまで待つ'],
  ['仕事の偏り','空いた係へ次を渡せる','重い仕事が一人に寄る場合がある'],
 ],
};
function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
export const workshopPacketLoadTrials={
 messages:step([
  '一通でも八通でも一回しか固定費用を払わないので、八件が届く時刻は同じです。',
  '八件の中身を保っても、八通なら固定費用を八回、まとめた一通なら一回払います。',
  '一通にまとめると伝達する八件の中身が失われます。',
 ],1,[
  'この費用模型では一通ごとに固定の3を払います。',
  '同じ荷物を運ぶときでも、送信の回数で費用が変わりました。',
  'まとめても全件の値はそのまま確認できます。',
 ],communication),
 first:step([
  '一件ずつ送ると最初は4です。八件をまとめると最初は11ですが、全体は32から11に縮みます。',
  '八件をまとめる方が、最初の一件を必ず早く使えます。',
  '最初と最後に届く時刻を別々に見る必要はありません。',
 ],0,[
  '最初の結果までの時間と、全部が終わる時間を分けられました。',
  '一通で運ぶと、全部を載せた便を待ってから最初の件を受け取ります。',
  '目的によって確かめたい時刻が違います。',
 ],communication),
 parallel:step([
  '一件ずつ送れば、準備が何回増えても作業は必ず最短です。',
  '八件を一人に渡しても、残る一人が同時に全体の半分を実行します。',
  'この重さの並びでは二件ずつが最短です。全部をまとめると偏り、一件ずつでは準備の回数が増えます。',
 ],2,[
  '小さく分けると空いた係へ渡せますが、準備の回数も増えます。',
  'この方式では、一組を渡した係がその組を引き受けます。',
  '作業の重さと、一組を受け取る費用を両方数えました。',
 ],distribution),
 tradeoff:step([
  '伝達の往復を減らせば、すべての場面で最初の応答も早くなります。',
  '最初の結果、全体の終了、使う係を別々に考えます。組の大きさは測りたい結果によって変えます。',
  '同じ記録の合計が出れば、伝達の回数や作業の偏りは常に同じです。',
 ],1,[
  '一件だけ届く時点と全件が届く時点で違いを調べます。',
  '費用、最初の結果、仕事の偏りのどれを優先するかを分けられました。',
  '同じ内容を出せても、かかる時間や往復の数が異なります。',
 ],costs),
};
