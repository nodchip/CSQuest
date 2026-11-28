import { drawNoticeLogicTable } from './garden-notice-logic.js';
import { drawQuestChart } from './quest-chart.js';

const measurements = [
  [
    "連続・128人",
    0.1024,
    91.7,
    98
  ],
  [
    "連続・256人",
    0.1024,
    86.5,
    90.5
  ],
  [
    "飛び飛び・256人",
    2.433024,
    102.7,
    103.8
  ]
];
const benchmarkRows = measurements.flatMap(([label, time, ...powers]) =>
  powers.map((power, index) => [`${label}・${index + 1}回目`, `${time.toFixed(4)} ms`, `${power.toFixed(1)} W`])
);

export function drawMeasuredGpuBenchmark(report, plot) {
  if (!plot) return;
  drawNoticeLogicTable(report, plot);
  const maxTime = 2.6;
  const minPower = 80;
  const powerRange = 30;
  drawQuestChart(report, {
    caption: '横はGPUの時間（ms）、縦はボード電力（W）。丸は1回目、四角は2回目。数値と条件は表で確かめられます。',
    ticks: [0, 1, 2, 2.6].map(tick => [tick / maxTime, tick]),
    verticalTicks: [80, 90, 100, 110].map(tick => [(tick - minPower) / powerRange, tick]),
    series: [
      { color: '#175682', line: false, marker: 'circle', points: measurements.map(([, time, power]) => [time / maxTime, (power - minPower) / powerRange]) },
      { color: '#9b3d19', line: false, marker: 'square', points: measurements.map(([, time, , power]) => [time / maxTime, (power - minPower) / powerRange]) }
    ]
  });
}

function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}

export const howManyTilesMove={
 access:step([
  "読み方を比べる時は、同じ数の要素で同じ答えになることを確かめてから、配置と組の大きさを変える",
  "連続した値を読む処理だけ要素数を半分にして、二つの時間を直接比べる",
  "飛び飛びに読むときは、結果もどの番号に書いてもよい",
 ],0,[
  "同じ仕事を保ったまま、メモリの使い方と組の大きさを変えられました。",
  "仕事の量が変わると、読み方だけによる差を比べられません。",
  "どの実装でも、同じ添字の結果に書く条件を保ちます。",
 ],{
  caption:"同じ数を足すときの読み方",
  columns:["処理の案","隣の担当が読む場所","同じ処理で保つこと"],
  rows:[
   ["連続する値を読む","隣り合うアドレス","各添字が一度ずつ足される"],
   ["飛び飛びの値を読む","互いに離れたアドレス","並びを変えても、各添字が一度ずつ足される"],
   ["同じ順で比べる条件","同じGPU、同じ入力・出力、同じ要素数","グループの人数だけを変える場合は並びを保つ"],
  ],
 }),
 measure:step([
  "計算台全体が一回の計算に使ったエネルギーの測定値として、86.5 Wを報告する",
  "同じ計算を繰り返し、GPUの計算時間と、その間に観測したGPUボード電力を別に記録する",
  "二回の連続アクセスの時間が同じなので、他の仕事でも必ず同じ結果になる",
 ],1,[
  "Wは電力です。実行時間や消費エネルギーとは区別します。",
  "時刻の計測範囲と電力を観測した範囲をそろえて確認できました。",
  "計測した計算と機器を記録し、別の仕事にはそのまま当てはめません。",
 ],{
  caption:"一回の時間と電力を観測する",
  columns:["条件","GPUで1回計算する時間の代表値","1回目のボード電力の平均","2回目のボード電力の平均"],
  rows:[
   ["連続・128人","0.1024 ms","91.7 W","98.0 W"],
   ["連続・256人","0.1024 ms","86.5 W","90.5 W"],
   ["飛び飛び・256人","2.4330 ms","102.7 W","103.8 W"],
  ],
 }),
 graph:step([
  "横を試した順番、縦を時間にして、電力を同じ横の値に足す",
  "横をGPUボード電力、縦を要素の個数にして、今回の時間は点に表さない",
  "横をGPU時間、縦をボード電力として、飛び飛びの初回は約2.4330 msと102.7 Wの組を一点に置く",
 ],2,[
  "同じ測定で得た時間と電力の二つを一つの点にします。",
  "どちらの値を使う図か、横と縦を確かめます。",
  "一回ごとの時間と電力を、同じ測定の組のまま散布図にできました。",
 ],{
  caption:"時間と電力の組を散布図にする",
  columns:["条件","横・GPUでの時間","縦・GPUボード電力"],
  rows:benchmarkRows,
 }),
 interpret:step([
  "この図の結果が、すべてのGPU、データの大きさ、仕事で成り立つと主張する",
  "同じ計算でも今回の配置で結果が異なったと報告し、二回の値と測った範囲を一緒に添える",
  "ボード電力が大きければ、処理の長さや処理した数を調べなくても一回に使うエネルギーが決まる",
 ],1,[
  "別の装置や入力を使うときは、同じ条件で比較し直します。",
  "工房で再現できる比較として、測った範囲とデータを持ち帰れました。",
  "一回のエネルギーは、使った時間と電力の両方に関係します。",
 ],{
  caption:"この図からどこまで言えるか",
  columns:["観察","二回の実行","次に確かめたいこと"],
  rows:[
   ["連続と飛び飛びを比べる","このGPUでは、連続したアクセスの方が短いGPU時間","データの並びと、使った通信・記憶の内訳を調べる"],
   ["2種類の連続を比べる","選んだ時刻の測り方では時間の代表値は同じ","測定の細かさや平均電力のばらつきを見る"],
   ["機器全体を比べる","観測はGPUボードの電力","CPUなどを含む機器の消費は別に測る"],
  ],
 }),
};
