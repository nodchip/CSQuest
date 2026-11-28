import { hlsScheduleState } from './hls-schedule.js';

const singleMultiplier = hlsScheduleState('one', ['left', 'tick', 'right', 'tick', 'sum', 'tick']);
const dualMultipliers = hlsScheduleState('two', ['left', 'right', 'tick', 'sum', 'tick']);
function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}

export const twoTransfersForOneClock={
 transfer:step([
  "Aが変わった直後の値をBも読めば、二つの値を交換できる",
  "AとBがそれぞれ立上り前に相手が持っていた値を受け取る",
  "どちらの回路でも、二度目の立上りまで同じ値を持つ",
 ],1,[
  "Aを先に書き換えると、Bに渡す元の値が失われます。",
  "立上り前の二つの値を使って、一度ずつ正しく交換できました。",
  "最初の立上りで、Bの値が3と5に分かれます。",
 ],{
  caption:"二つの値を交換する",
  columns:["時点","同じ立上りで更新したAとB","順に代入したAとB"],
  rows:[
   ["リセット後","3・5","3・5"],
   ["最初の立上りの後","5・3","5・5"],
   ["次の立上りの後","3・5","5・5"],
  ],
 }),
 hdl:step([
  "flagには連続代入、二つの値の交換には立上りで非ブロッキング代入を使う",
  "flagを連続代入にすると、クロックの立上りまで更新されない",
  "aとbの交換には、aを先に上書きする順序が必要",
 ],0,[
  "今の入力で決まる回路と、立上りで値を変える回路を記述できました。",
  "連続代入はこの例ではクロックを使いません。",
  "上書きする前の値を両方に残して交換します。",
 ],{
  caption:"Verilogの記述を選ぶ",
  columns:["記述の候補","例","ここでの意味"],
  rows:[
   ["連続代入","assign flag = a & b;","aまたはbが変わると、ANDの結果が更新される"],
   ["立上りでの非ブロッキング代入","always @(posedge clk) begin a <= b; b <= a; end","立上り時に読んだ値を更新に使う"],
   ["手続き内のブロッキング代入","always @(posedge clk) begin c = d; d = c; end","この手続きでは先の更新値を次の行で読む"],
  ],
 }),
 allocate:step([
  "加算と同じ刻まで片方の乗算を遅らせても、加算の入力はそろう",
  "乗算器1台で二つの積を同時に求められる",
  "独立した乗算を2台で並行に行い、両方が終わった次の刻に足す",
 ],2,[
  "この計画では、加算を始める刻に両方の積が必要です。",
  "この模型では一つの乗算器を同時に二つの計算に使えません。",
  "依存関係を守り、演算器の数に応じた計画を選べました。",
 ],{
  caption:"二つの積を足す計画",
  columns:["使える演算器","1刻目","2刻目","3刻目","結果"],
  rows:[
   ["乗算器1台","2×3","4×5","二つの積を足す",String(singleMultiplier.completed.sum)],
   ["乗算器2台","2×3と4×5を並行","二つの積を足す","完了済み",String(dualMultipliers.completed.sum)],
  ],
 }),
 limits:step([
  "高位合成なら出力されたRTLを検証する必要がなくなる",
  "記述とスケジュールの役割を分け、実際に作られた回路をさらに確認する",
  "同じ結果26なので、どちらの計画も実際の回路面積と速度が等しい",
 ],1,[
  "変換後のRTLも、仕様や制約を満たすか確認します。",
  "設計に与えた制約と、変換後に残る検査を区別できました。",
  "同じ計算をする回路でも、使う演算器や時間は異なります。",
 ],{
  caption:"設計手法の違い",
  columns:["方法","入力として決めること","それでも確認すること"],
  rows:[
   ["RTLでの記述","信号やレジスタの転送と更新条件","入出力と時刻が仕様に合うか"],
   ["高位合成","演算、目標、使用できる資源","依存を守る配置、作られたRTLの動作と制約"],
   ["今回のモデル","一つの演算に1刻、入力は準備済み","多周期演算、面積や電力、回路の遅延は別に検査"],
  ],
 }),
};
