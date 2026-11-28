import {availabilityCases,availabilitySummary,missionOutcome,missionLength} from './availability.js';

const records={
 caption:'灯台が使えた時刻と、四刻ずっと使えた出発を比べる',
 columns:['灯台','12刻の記録','灯った時刻の割合','出発できた回数','中断しなかった回数'],
 rows:Object.entries(availabilityCases).map(([key,entry])=>{
  const result=availabilitySummary(key);
  return [entry.name,entry.uptime.map(up=>up?'灯':'消').join(' '),
   result.uptime+'/'+result.total+' = '+(result.uptime/result.total*100)+'%',String(result.eligible),String(result.success)];
 }),
};
function describe(kind){
 return {success:'中断なし',interrupted:'途中で消える',unavailable:'出発できない'}[kind];
}
const journey={
 caption:'選んだ出発から四刻の間、灯りが必要',
 columns:['灯台','出発時刻','四刻の記録','結果'],
 rows:[['frequent',1],['frequent',4],['long',6],['long',7]].map(([key,start])=>{
  const result=missionOutcome(key,start);
  return [availabilityCases[key].name,String(start),result.window.map(up=>up?'灯':'消').join(' '),describe(result.outcome)];
 }),
};
const repairs={
 caption:'平均して90刻で停止し、修理してまた使う模型',
 columns:['使える時間','修理にかかる時間','使える時間の割合','長く止まらず続くか'],
 rows:[10,1].map(repair=>[
  '90刻',repair+'刻',(90/(90+repair)*100).toFixed(1)+'%','停止するまでの条件は同じ',
 ]),
};
const probability={
 caption:'四刻とも止まらないモデル。各刻の停止が独立だと仮定',
 columns:['一刻で使い続けられる確率','必要な刻','四刻連続で使い続ける確率'],
 rows:[.99,.95].map(p=>[(p*100).toFixed(0)+'%',String(missionLength),(p**missionLength*100).toFixed(2)+'%']),
};
function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
export const workshopWhichLightStaysOnTrials={
 records:step([
  '可用性が同じなので、どの出発でも両方とも四刻続けて灯ります。',
  '四刻の間に消えるかは分かりますが、使える時刻の割合は数えられません。',
  'どちらも9/12で使えますが、四刻の間に消えなかった出発の数は違います。',
 ],2,[
  '短い停止が繰り返すと、使える時刻が多くても四刻続く区間はない場合があります。',
  '灯っている時刻を数えることと、四刻の並びを数えることは別にできます。',
  '使える時刻の多さと、中断せず使い続けられた数を分けました。',
 ],records),
 journey:step([
  '出発時に灯っていても、四刻の途中で消える場合があるので、出発時刻からの並びを確認します。',
  '一度灯っているのを見れば、続きの三刻は確かめなくて構いません。',
  '出発時に消えていた場合も、中断なしで着いた航海に数えます。',
 ],0,[
  '出発できなかった場合と、出発した後の中断を分けられました。',
  '最初に使えることと、必要な間ずっと使えることは違います。',
  '消えていて出発できない場合は、中断なしには数えません。',
 ],journey),
 repairs:step([
  '修理が速いと、停止した回数も必ず減ります。',
  '停止までの条件が同じでも、修理が速ければ使える時間の割合が増えます。',
  '使える時間の割合を求めるとき、修理していた時間は合計から外します。',
 ],1,[
  '修理にかかる時間を減らしても、次に止まるまでの条件はこの模型で変わりません。',
  '停止を少なくする改善と、停止から早く戻す改善を区別できました。',
  '止まっていて使えない時間も、観察した長さに足します。',
 ],repairs),
 probability:step([
  '四刻で0.99と0.95を別々に四回足し、100%を超えたら100%にします。',
  '一刻の確率が99%なら、四刻連続でも必ず99%です。',
  '独立と仮定する時だけ、各刻の確率を四回掛けます。実際の停止が続く場合は別に調べます。',
 ],2,[
  '四刻すべてで条件を満たす確率を求めるときは、この模型では掛けます。',
  '必要な時間が長いほど、途中で止まる可能性が増えます。',
  '必要な期間と、続けて使える確率を求める前提を確認しました。',
 ],probability),
};
