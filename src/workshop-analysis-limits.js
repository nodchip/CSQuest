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
 choices:['型の誤りへの到達をいつも決められる検査器があると仮定し、その巻物から停止するかを知る','任意の機械Mと入力wを選び、その動作をそのまままねる巻物を作る','Mが停止して次へ進んだときだけ、型の合わない操作を一つ行うようにする'],
 answer:[1,2,0],
 run(selected){
  const ok=selected.length===order.answer.length&&selected.every((item,i)=>item===order.answer[i]);
  return {ok,lines:[ok?'巻物が型の誤りに届くのは、Mがwで停止するときだけです。正確な判定器があれば、停止をいつも決められてしまいます。':'任意の機械と入力から巻物を作り、停止した場合だけ誤りに進む処理を足して、判定器で何が分かるかを考えます。'],plot:proof};
 },
};
export const workshopAnalysisLimitsTrials={
 trace:single([
  '型の確認で拒まれた巻物は、実行しても必ず型の誤りに到達します',
  '回り続ける巻物は、後ろで必ず型の誤りを実行します',
  '通らない道に型が合わない操作がある場合も拒む検査です。実行すると正常に終わる例と、誤りに到達する例があります',
 ],2,[
  '拒否された原因が通らない道にある場合は、実行ではその式に到達しません。',
  '回り続けて次へ進めないなら、その後ろの操作は実行されません。正常終了と違う状態です。',
  'この鏡は各操作の型を調べます。操作が実行されるかを完全には判定しません。',
 ],outcomes),
 flow:single([
  '必ず数の道だと根拠を持って判断できれば、合わない操作がある灯りの道を候補から除けます。条件が不明なら両方残します',
  '条件の値が不明な場合でも、数の道だけを候補にすれば精度が上がります',
  '条件がいつでも数の道だと分かっても、通らない道はどの静的解析でも除けません',
 ],0,[
  '実行前に型や到達の候補を調べるのが静的解析です。分かる条件では結果を絞れます。',
  '実際に灯りの道を通れるなら、除くと誤りの可能性を見落とします。',
  '条件が固定した例では、到達しない道を絞れる方法もあります。',
 ],flow),
 order,
 limits:single([
  '停止問題があるので、数と真偽だけの小さな式の型ですら判定する規則を作れません',
  '小さな言語の型規則に従うかは判定できる場合があります。一般の実行で指定の誤りが起きるかを常に正確に判定するのは別です',
  '有限回試して誤りが出なければ、どの入力でも誤りがないと分かります',
 ],1,[
  '書かれた型規則を調べる問題と、任意の計算の実際の動作をすべて調べる問題を分けます。',
  '誤りを見逃さない規則なら、判断できないものまで受理せず、実行では安全な例も拒むことがあります。',
  '有限の試行では、別の経路の誤りやもっと後で起きる誤りの可能性が残ります。',
 ],outcomes),
};
