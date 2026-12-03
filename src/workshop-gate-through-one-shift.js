export const states={
 closed:'赤：待機',
 checking:'橙：通路確認',
 open:'緑：通行可',
 closing:'橙：戸を閉める',
 stopped:'赤：作業終了',
};
const transitions={
 closed:{request:'checking',end:'stopped'},
 checking:{clear:'open',blocked:'closed'},
 open:{passed:'closing'},
 closing:{shut:'closed'},
 stopped:{},
};
const events={
 request:'荷車が到着',
 clear:'通路の安全を確認',
 blocked:'通路に障害物あり',
 passed:'荷車が通過',
 shut:'戸が閉じた',
 end:'閉じた状態で終業する',
};
export function next(state,event){
 return transitions[state][event]??state;
}
function trace(inputs){
 const rows=[['始め','入力なし',states.closed]];
 let current='closed';
 for(const [index,event] of inputs.entries()){
  current=next(current,event);
  rows.push([String(index+1),events[event],states[current]]);
 }
 return rows;
}
const configuration={
 caption:'灯りの色だけでは区別できない状態も定義する',
 columns:['状態','ここでできる仕事','次へ移る条件の例'],
 rows:[
  [states.closed,'荷車を待つ','到着すると通路確認へ'],
  [states.checking,'通路の障害物を調べる','安全確認で通行可、障害物があれば待機へ'],
  [states.open,'荷車が通るまで見守る','通過すると戸を閉める'],
  [states.closing,'閉じたことを確かめる','戸が閉じると待機へ'],
  [states.stopped,'次の勤務まで受付をしない','同じ勤務中は作業終了を保つ'],
 ],
};
const journey={
 caption:'荷車が到着し、通り抜けた後に終業する',
 columns:['時刻','起きたこと','その直後の状態'],
 rows:trace(['request','clear','passed','shut','end','request']),
};
const alternative={
 caption:'同じ「通路の安全を確認」の入力でも、今いる状態が違う',
 columns:['それまでの経過','入力前の状態','確認を受けた後'],
 rows:[
  ['荷車が来た',states.checking,states[next('checking','clear')]],
  ['障害物が見つかって待機に戻った',states.closed,states[next('closed','clear')]],
  ['勤務を終えた',states.stopped,states[next('stopped','clear')]],
 ],
};
const repairs={
 caption:'障害物が見つかり、荷車が再度到着する',
 columns:['時刻','起きたこと','その直後の状態'],
 rows:trace(['request','blocked','clear','request','clear','passed','shut','end']),
};
const order=[2,0,3,1];
function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
export const workshopGateThroughOneShiftTrials={
 configuration:step([
  '灯りが赤であればいつでも、到着を知らせるだけで次に進める状態にします。',
  '始めの待機と最後の作業終了を分け、同じ橙でも安全確認と閉じる途中を分けます。',
  '走り始めた荷車の数だけを覚え、戸が閉まったかは忘れます。',
 ],1,[
  '赤でも、勤務中の待機と勤務を終えた状態ではできることが違います。',
  '次に行う仕事を決めるために必要な状態を分けられました。',
  '荷車を数えることだけでは、次の通行を許せるか判断できません。',
 ],configuration),
 journey:{
  choices:['安全を確認して緑へ','戸が閉じたことを確認して赤へ','到着を受け取り橙へ','通過を確かめて閉じる途中の橙へ'],
  answer:order,
  run(selected){
   const ok=selected.length===order.length&&order.every((choice,index)=>choice===selected[index]);
   return {ok,lines:[ok?'到着から通過、閉じるところまで、規則に沿って並びました。':'閉じた戸から始め、安全確認と通過を待ってから戸を閉じます。'],plot:journey};
  },
 },
 alternative:step([
  '確認の入力は、通路確認をしている状態でだけ通行可に進めます。',
  '通路の安全を確認した入力なら、どの状態でも通行可に進みます。',
  '同じ入力には絶対に同じ出力しか出ないので、現在の状態は使いません。',
 ],0,[
  '今の状態と起きたことを合わせると、次の状態を一つに決められました。',
  '待機中や勤務終了後には、確認の入力だけで通行を許しません。',
  '処理の途中でどの状態にいるかを保つ仕組みです。',
 ],alternative),
 repairs:step([
  '障害物を見つけた次の拍に、到着を受け付けず緑へ変わります。',
  '終業後に到着すると、荷車を通すために緑へ変わります。',
  '障害物で待機へ戻り、次の到着と安全確認があってから初めて緑に進みます。',
 ],2,[
  '障害物が見つかると、次も今の状態から規則をたどります。',
  '終業すると、その勤務中は到着を受け付けない状態です。',
  '予定と異なる経過でも、規則から各時刻の状態を追えました。',
 ],repairs),
};
