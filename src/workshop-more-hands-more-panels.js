import {pdcScalingResult,pdcScalingWorkers} from './pdc-scaling.js';

const fixed={
 caption:'工房の板16枚を、人数を変えて仕上げる模型',
 columns:['人数','全体の板','一人あたりの板','準備と連絡も含めた時間'],
 rows:pdcScalingWorkers.map(workers=>{
  const {work,parallel,time}=pdcScalingResult('strong',workers);
  return [workers+'人',work+'枚',parallel+'枚',time+'拍'];
 }),
};
const growing={
 caption:'一人16枚のまま、工房が仕上げる板を増やす模型',
 columns:['人数','全体の板','一人あたりの板','準備と連絡も含めた時間'],
 rows:pdcScalingWorkers.map(workers=>{
  const {work,parallel,time}=pdcScalingResult('weak',workers);
  return [workers+'人',work+'枚',parallel+'枚',time+'拍'];
 }),
};
const overhead={
 caption:'板16枚をさばく時間を、何に使ったか分ける',
 columns:['人数','共通の準備','板の作業時間','連絡に必要な時間','合計'],
 rows:pdcScalingWorkers.map(workers=>{
  const {preparation,parallel,overhead,time}=pdcScalingResult('strong',workers);
  return [workers+'人',preparation+'拍',parallel+'拍',overhead+'拍',time+'拍'];
 }),
};
const measured={
 caption:'同じ計算の板をNode.jsで処理した一例。5回の中央値',
 columns:['働き手','全体96枚','このときの一人分','一人24枚','このときの全体'],
 rows:[
  ['1','12.80 ms','96枚','3.17 ms','24枚'],
  ['2','6.50 ms','48枚','3.27 ms','48枚'],
  ['4','3.34 ms','24枚','3.38 ms','96枚'],
 ],
};
function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
export const workshopMoreHandsMorePanelsTrials={
 fixed:step([
  '二人なら32枚、四人なら64枚を用意し、そのまま同じ仕事を速くしたことにします。',
  '人数を増やすたび、各人が16枚ずつ仕上げるとします。',
  '板を16枚にそろえ、何人なら一組の板を早く仕上げられるか比べます。',
 ],2,[
  '同じ全体の仕事の時間を比べるには、板の枚数をそろえます。',
  '一人の枚数をそろえる場合は、別の問いに答えます。',
  '全体の量を固定する強スケーリングの条件を決めました。',
 ],fixed),
 growing:step([
  '一人16枚のまま、二人なら32枚、四人なら64枚の所要時間を比べます。',
  '全体を16枚にして、人数が増えるほど一人分の板を減らします。',
  '人数を増やしたらどんな枚数でも同じ時間になるとみなします。',
 ],0,[
  '一人の量を固定する弱スケーリングの条件を決めました。',
  'それは全体の量を固定する比較です。一人分の枚数をそろえます。',
  '一人が受け持つ量を決め、実際の時間を比べます。',
 ],growing),
 overhead:step([
  '八人にすれば四人の時間が必ず半分になります。',
  '四人は12拍、八人は14拍。連絡の費用が増えるため、この条件では四人が速いです。',
  'どの人数でも準備と連絡がなくなるので、16拍を人数で割れば十分です。',
 ],1,[
  '一人で扱う枚数は減りますが、待ち合わせや連絡も増えます。',
  '分担で短くなる時間と、連絡で増える時間を分けられました。',
  '全体で必要な準備と、人数に合わせて増える連絡の時間も数えます。',
 ],overhead),
 measured:step([
  '一つの試験で、どんな作業でも四人なら時間は4分の1になると分かりました。',
  '一人24枚の試験は全体の枚数が違うため、時間の比較に意味がありません。',
  '96枚を固定すると時間が短くなり、一人24枚を固定すると同程度の時間で全体の枚数が増えました。',
 ],2,[
  'この記録は一つの計算と環境での値です。別の作業は条件をそろえて測ります。',
  '一人の担当を同じにして全体を増やすと、規模が増えても処理できるか確かめられます。',
  '実験の二つの条件と、それぞれの測定が答える問いを区別できました。',
 ],measured),
};
