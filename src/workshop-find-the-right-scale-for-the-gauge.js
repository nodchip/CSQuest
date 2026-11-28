import { fixedPointEncode } from './fixed-point.js';

function encodingRow(key) {
  const encoding = fixedPointEncode(key);
  const values = [encoding.input, encoding.integer, encoding.value];
  return values.map(value => value === null ? '拒否' : String(value).replace('-', '−'));
}

function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}

export const rightScaleForTheGauge={
 scale:step([
  "小数ビットを増やすと、刻みが細かくなり、同じ8ビットで表せる範囲は狭くなる",
  "小数ビットを増やすと、8ビットでも刻みと値の範囲がそのままになる",
  "小数ビットを6にすれば、最大値も最小値の絶対値も大きくなる",
 ],0,[
  "ビット数を保ったまま、細かさを変える代わりに狭くなった範囲も確認しました。",
  "小数ビットの数が変わると、1ビット分の値と表せる範囲が変わります。",
  "小数6ビットでは、表せる範囲は−2から1.984375です。",
 ],{
  caption:"同じ8ビットを違う目盛りに使う",
  columns:["下位の小数ビット数","隣り合う値の差","最小","最大"],
  rows:[
   ["4","0.0625","−8","7.9375"],
   ["6","0.015625","−2","1.984375"],
  ],
 }),
 round:step([
  "中間の値はいつも大きい値へ丸める",
  "この規則では、二つの目盛りの中間なら符号付きの格納整数が偶数になる方を選ぶ",
  "1.3はどの二進の固定小数点でもそのまま記録できる",
 ],1,[
  "0と1の中間では、偶数の0へ丸めます。",
  "中間での丸め方をそろえ、読み戻した差を確認しました。",
  "この目盛りでは1.3は1.3125に丸められます。",
 ],{
  caption:"目盛りの間にある値を記録する",
  columns:["入力","丸めた整数","整数を16で割って読み戻した値"],
  rows:[
   encodingRow('ordinary'),
   encodingRow('tieZero'),
   encodingRow('tieTwo'),
   encodingRow('lowerTie'),
  ],
 }),
 boundary:step([
  "丸めた整数が128でも8ビットのデータに必ずそのまま収まる",
  "入力の小数部分をすべて切り捨てれば、指定した丸め規則と同じ結果になる",
  "この規則では丸めた整数が−128から127の外なら拒否する",
 ],2,[
  "8ビットの符号付き整数で正の最大は127です。",
  "中間値の丸めや負の入力で、切り捨てとは結果が変わります。",
  "表せない値を見つけ、新しい形式に変えるべき場合を見分けました。",
 ],{
  caption:"丸めると範囲を越える",
  columns:["入力","丸めた整数","出力"],
  rows:[
   ["7.9375","127","7.9375"],
   encodingRow('upper'),
   encodingRow('lowerTie'),
   encodingRow('lowerOverflow'),
  ],
 }),
 choose:step([
  "−3から3を、0.02以下の刻みで記録するなら、候補では16ビット・小数8を使う",
  "8ビット・小数6なら刻みが細かいので、−3も必ず記録できる",
  "8ビット・小数4なら−3を記録できるので、刻みも0.02以下である",
 ],0,[
  "範囲と刻みをどちらも満たす形式を選べました。",
  "8ビット・小数6では最小が−2です。",
  "刻み0.0625は指定された0.02より大きいです。",
 ],{
  caption:"二つの計測器から伝票が届く",
  columns:["試した形式","刻み","表せる範囲"],
  rows:[
   ["8ビット・小数4","0.0625","−8〜7.9375"],
   ["8ビット・小数6","0.015625","−2〜1.984375"],
   ["16ビット・小数8","0.00390625","−128〜127.99609375"],
  ],
 }),
};
