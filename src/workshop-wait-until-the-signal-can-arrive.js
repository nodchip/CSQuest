import { createInstructionTrial, tickInstruction } from './instruction-pipeline.js';

function dependencyRow(label, mode) {
  let trial = createInstructionTrial(mode);
  while (!trial.done) trial = tickInstruction(trial);
  return [label, String(trial.cycle), String(trial.stalls), String(trial.blue)];
}
function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}

export const signalCanArrive={
 clock:step([
  "同じクロックなら短い方の1.8 nsに合わせてよい",
  "三つのゲートを一段で通る構成も、周期3.2 nsで安全と判断する",
  "周期3.2 nsなら二段とも間に合い、一段の構成は間に合わない",
 ],2,[
  "同じクロックに載る各段が、その周期に収まることを確かめます。",
  "一段の経路には4.3 ns必要です。",
  "受け側の準備も含め、一番時間のかかる経路に合わせました。",
 ],{
  caption:"立上りから次の立上りまで",
  columns:["経路","送信レジスタから出るまで","ゲートと配線","受信側の準備時間","必要な周期"],
  rows:[
   ["三つのゲートを一段で通る","0.3 ns","3.8 ns","0.2 ns","4.3 ns"],
   ["途中にレジスタを置く・前段","0.3 ns","2.5 ns","0.2 ns","3.0 ns"],
   ["途中にレジスタを置く・後段","0.3 ns","1.3 ns","0.2 ns","1.8 ns"],
  ],
 }),
 distance:step([
  "60%の案は伝わるだけで往復約10 nsかかるので、距離や期限を見直す",
  "片道が約5 nsなので、往復も8 ns以内と判断する",
  "光速は、媒体や配線を変えても必ずそのまま使える速度だ",
 ],0,[
  "片道と往復を分け、処理の前にかかる時間も期限に入れました。",
  "返事が同じ距離を戻ります。往復は約10 nsです。",
  "真空中の光速と媒体での伝搬速度を区別します。",
 ],{
  caption:"0.9 m先の測り台に信号を送る",
  columns:["条件","片道","往復","往復8 nsの期限"],
  rows:[
   ["真空中の光速で伝わると仮定","約3.0 ns","約6.0 ns","間に合う"],
   ["同じ距離を光速の60%で伝わると仮定","約5.0 ns","約10.0 ns","間に合わない"],
  ],
 }),
 hazard:step([
  "転送できれば同じ4刻で正しい値3を置ける。使える値がまだなければ待つ",
  "4刻で終われば、後の命令が読んだ値は必ず正しい",
  "一つの命令が前より遅く終わる場合でも、必ず転送だけで待ちをなくせる",
 ],0,[
  "必要な値がどの段で使えるか確かめ、待機と転送を選べました。",
  "対策なしでは古い値を読んだため、答えが1です。",
  "転送先が読む時刻までに結果ができない場合は、待ちが必要です。",
 ],{
  caption:"前の命令の結果を使う",
  columns:["方式","完了までの刻","待ち","後の命令が置く値"],
  rows:[
   dependencyRow('対策なし', 'unsafe'),
   dependencyRow('結果が書かれるまで待つ', 'stall'),
   dependencyRow('実行した結果を直接転送', 'forward'),
  ],
 }),
 tradeoff:step([
  "段を増やしても、全ての処理が必ず1周期で完了する",
  "周期と一件が終わるまでの時間を分け、依存がある場合の待ちも調べる",
  "周期はゲートの個数だけで決まり、レジスタや配線の時間は加えない",
 ],1,[
  "二段に分けると、同じ仕事は両方の段を通ります。",
  "連続して受け付ける間隔と、個々の結果を待つ時間を分けました。",
  "送り出し、配線、受け取りの準備にも時間がかかります。",
 ],{
  caption:"段を分けて流すと何が変わるか",
  columns:["観点","二段に分けた場合","確認すること"],
  rows:[
   ["クロック周期","各段のうち遅い方を基準にする","段の間のレジスタの遅れも含める"],
   ["一つの処理が終わるまで","二つの立上りを使う","3.2 ns周期なら、二周期で6.4 ns"],
   ["連続して処理する時","各段は異なる仕事を並行できる","依存や停止で予定どおり流れない場合がある"],
  ],
 }),
};
