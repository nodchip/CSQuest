import {approximationResult,approximationScrolls} from './type-approximation.js';

const labels={accept:'受理',reject:'拒否',finish:'正常に終わる',error:'型の誤り',running:'回り続ける'};
const outcomes={
 caption:'規則による確認と実行の結果',
 columns:['巻物','操作の型を全部確認','この例を実行'],
 rows:Object.entries(approximationScrolls).map(([id,{name}])=>[name,...['static','run'].map(mode=>labels[approximationResult(id,mode)])]),
};
const flow={
 caption:'条件が分かると到達しない道を除ける',
 columns:['分岐の条件','到達の候補','不適合な操作は候補か'],
 rows:[
  ['必ず数の道','数だけ','いいえ'],
  ['必ず灯りの道','灯りだけ','はい'],
  ['条件の値を限定できない','数・灯り','はい'],
 ],
};
const proof={
 caption:'機械の停止と、続く型の誤り',
 columns:['もとの機械','後ろの処理に進むか','巻物は型の誤りに到達するか'],
 rows:[
  ['停止する','停止後に進む','到達する'],
  ['停止しない','後ろまで進まない','到達しない'],
 ],
};
function single(choices,answer,feedback,plot){
 return {choices,answer,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
const order={
 choices:['作った指示書を鏡で調べ、足し算の誤りが起きるか聞く','調べたい手順を、そのまま動かす指示書を作る','手順が終わったあとにだけ、灯りの札を足すように書き足す'],
 answer:[1,2,0],
 run(selected){
  const ok=selected.length===order.answer.length&&selected.every((item,i)=>item===order.answer[i]);
  return {ok,lines:[ok?'鏡が「誤りが起きる」と答えるときだけ、元の手順は終わります。この鏡があれば、どんな手順でも終わるかどうか分かることになります。':'まず元の手順を動かす指示書を用意し、終わったあとに誤りが起きるようにします。その指示書を鏡に見せます。'],plot:proof};
 },
};
export const workshopAnalysisLimitsTrials={
 trace:single([
  '鏡が誤りを指摘すると、動かしたときも必ずその誤りが起きる',
  '同じ場所を回り続ける手順も、いつかその先の誤りまで進む',
  '鏡は実際に通らない道の誤りも指摘するので、動かすと正常に終わることがある',
 ],2,[
  '拒否された原因が通らない道にある場合は、実行ではその式に到達しません。',
  '回り続けて次へ進めないなら、その後ろの操作は実行されません。正常終了と違う状態です。',
  'この鏡は各操作の型を調べます。操作が実行されるかを完全には判定しません。',
 ],outcomes),
 flow:single([
  '数の札を使う道に必ず進むと分かったときだけ、灯りの札の道を外す',
  '一度でも数の札の道に進むのを見たら、灯りの札の道を外す',
  '灯りの札の道を通らないと確認できても、どちらの道も候補に残す',
 ],0,[
  '必ず数の札の道に進むと分かるなら、灯りの札の道を候補から外せます。',
  '実際に灯りの道を通れるなら、除くと誤りの可能性を見落とします。',
  '条件が固定した例では、到達しない道を絞れる方法もあります。',
 ],flow),
 order,
 limits:single([
  '手順が終わるか分からないので、札の種類が決まりに合うかも調べられない',
  '指示書の札の種類は決まりと照らし合わせられる。実際にどの指示まで進んで誤りが起きるかは別の問題',
  '決めた回数だけ動かして誤りがなければ、別の札で動かしても誤りはない',
 ],1,[
  '書かれた型規則を調べる問題と、任意の計算の実際の動作をすべて調べる問題を分けます。',
  '誤りを見逃さない規則なら、判断できないものまで受理せず、実行では安全な例も拒むことがあります。',
  '有限の試行では、別の経路の誤りやもっと後で起きる誤りの可能性が残ります。',
 ],outcomes),
};
