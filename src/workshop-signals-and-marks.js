import {createSamplingTrial,samplingStep,samplingTimes} from './sensor-sampling.js';
import {quantizationReadings,quantizeReading} from './sensor-quantization.js';

const representations={
 caption:'時刻の扱いと、値の扱いを別々に見る',
 columns:['例','見る時刻','使う値'],
 rows:[
  ['川の水位と、動き続ける水位計の針','連続した時刻','目盛の間にも値がある'],
  ['毎正時に針の位置だけを写す','離れた観測時刻','針は目盛の間も指せる'],
  ['二つの状態を持つ許可ランプを随時見る','連続した時刻','点灯と消灯の二状態'],
  ['毎正時に水位を四段階の印で記録する','離れた観測時刻','四種類の印'],
 ],
};
function record(id){
 return samplingTimes(id).reduce(samplingStep,createSamplingTrial(id)).samples
  .map(({time,value})=>time+':'+value).join('、');
}
const time={
 caption:'読む時刻を選ぶと、途中の変化が記録に残らないことがある',
 columns:['合図','読む間隔','時刻:記録'],
 rows:[
  ['短い合図あり','2刻み',record('shortSlow')],
  ['合図なし','2刻み',record('noneSlow')],
  ['短い合図あり','1刻み',record('shortFast')],
 ],
};
const quantity={
 caption:'光の強さを四種類だけの印で表す',
 columns:['読んだ強さ','四つの印のどれか','測れる範囲'],
 rows:quantizationReadings.map(value=>{
  const {code,clipped}=quantizeReading(value);
  return [String(value),code,clipped?'範囲外':'範囲内'];
 }),
};
const improvements={
 caption:'消えた情報に合わせて、測り方を変える',
 columns:['分けたい場面','変えるところ','この模型での効果'],
 rows:[
  ['短い合図の有無','読む時刻の間を狭める','時刻1の短い合図を記録する'],
  ['強さ0.2と0.8','値の区切りを細かくする','区切り方によって、二つを別の印にできる'],
  ['量が4.2と、記録できる範囲の上端','測れる範囲を広げる','上端に押し込めずに記録する余地ができる'],
 ],
};
function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
export const workshopSignalsAndMarksTrials={
 representations:step([
  '毎正時に読むと、針の値まで自動で四つに分かれます。',
  '針が連続して動くこと、正時だけを読むこと、限られた印に置き換えることを別に見ます。',
  '二状態のランプは一度点くと、いつ何時に切り替わっても同じ記録になります。',
 ],1,[
  'いつ読むかを決めても、観測できる針の位置は連続した量です。',
  '時刻の扱いと、値を連続量か数えられる印で扱うかを分けられました。',
  '点灯と消灯の二状態でも、どの時刻に変わるかの情報は別です。',
 ],representations),
 time:step([
  '二刻みの記録では短い合図の有無を分けられず、一刻みで読むと時刻1の合図が見えます。',
  '二刻みで記録がすべて0なら、刻と刻の間にも合図はありません。',
  '読む時刻を増やすと、合図の値自体が1から2になります。',
 ],0,[
  '測る間隔を変えると、残る時刻の情報が変わると分かりました。',
  '記録した時刻以外で合図が出たかは、この記録からは分かりません。',
  '時刻の数を増やすことと、一回の記録で使う値を増やすことは別です。',
 ],time),
 quantity:step([
  '強さが異なるなら、どの二つを比べても印は異なります。',
  '00と記録すれば、その光の強さは必ず0です。',
  '0.2と0.8は同じ00になり、範囲を超えた4.2は範囲外と記録します。',
 ],2,[
  '値の区間の中では、異なる強さを同じ印で表します。',
  '00は値が0から1未満の区間を表します。',
  '同じ印になる値と、範囲を超える値を区別できました。',
 ],quantity),
 improvements:step([
  'どの問題も、読む時刻の間を広げれば解決します。',
  '合図を見逃すなら時刻の間隔、近い強さを同じ印にするなら値の区切りを見直します。',
  '範囲を超えて失われた強さも、同じ四つの印だけで正確に戻せます。',
 ],1,[
  '何の情報が失われたかに合わせて、時刻と値の扱いを見直します。',
  '時間方向の標本化と、値を印にする量子化の対策を分けられました。',
  '上端より大きい値は、同じ印から元の強さを確定できません。',
 ],improvements),
};
