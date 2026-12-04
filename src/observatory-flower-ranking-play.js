import {irisCalibrationResult} from './iris-calibration.js';
import {irisLogisticCandidates,irisLogisticEvaluate} from './iris-logistic.js';
import {logisticWorkshopTrace} from './logistic-workshop.js';
import {rankingAtThreshold,rankingCurve} from './observatory-probability-ranking.js';
import {drawQuestChart} from './quest-chart.js';
import {changingConditions,measurement} from './workshop-measurements.js';

const rounded=value=>Number(value.toFixed(3));
const percent=value=>rounded(value*100)+'％';
const odds=measurement('花びらを測った結果から、紫札のアヤメらしさを点にします。点だけでは見込みの割合が分かりません。低い札、真ん中の札、高い札で、何割の見込みになるか調べよう。',
 [['score','花に付けた点',{low:'低い点',middle:'真ん中の0点',high:'高い点'}]],
 ({score})=>{
  const z={low:-Math.log(4),middle:0,high:Math.log(4)}[score];
  const ratio=Math.exp(z);
  return [['花に付けた点',rounded(z)],['紫札の仲間とそれ以外の見込み',ratio+' 対1'],
   ['紫札のアヤメである見込み',percent(ratio/(1+ratio))]];
 },[{score:'low'},{score:'middle'},{score:'high'}]);
const learn=measurement('見本の花には正しい札を付けてあります。花に付けた点から見込みを出し、正しい札に割り当てた見込みが低かったときは、つまみを直します。直す前と、一度または三度直した後を比べよう。',
 [['count','直す回数',{none:'そのまま',once:'一度',repeat:'三度'}]],
 ({count})=>{
  const rounds={none:0,once:1,repeat:3}[count];
  const current=logisticWorkshopTrace('mixed',0,rounds).at(-1);
  return [['つまみの目盛り',rounded(current.w)],['基準点',rounded(current.b)],
   ['当たりにくさの点',rounded(current.logLoss)]];
 },[{count:'none'},{count:'once'},{count:'repeat'}]);
const tuning=measurement('手本を使って鑑定器を調整します。つまみを大きく変えると点を加える場合と、点を加えない場合を試そう。手本とは別に集めた花で、当たりにくさがいちばん小さくなる組を探してね。',
 [['rule','つまみが大きくなった時',{free:'点を加えない',charge:'少し点を加える'}],
  ['turns','直す回数',{few:'20回',many:'100回'}]],
 ({rule,turns})=>{
  const i=irisLogisticCandidates.findIndex(candidate=>candidate.lambda===(rule==='free'?0:0.2)&&candidate.steps===(turns==='few'?20:100));
  const {loss,correct}=irisLogisticEvaluate(i,'validation');
  return [['別に取った花での当たりにくさ',rounded(loss)],['その中で当たった花',correct]];
 },[{rule:'free',turns:'few'},{rule:'free',turns:'many'},{rule:'charge',turns:'few'},{rule:'charge',turns:'many'}]);
const kept=irisCalibrationResult('test',1).rows;
const thresholds=measurement('鑑定器のつまみは変えずに、紫の籠へ入れる見込みの境目だけを動かします。取り置いた20本で、拾い違いと見逃しがどう変わるか確かめよう。',
 [['cut','紫の籠へ入れる見込み',{low:'20％以上',middle:'50％以上',high:'80％以上'}]],
 ({cut})=>{
  const {tp,fp,tn,fn}=rankingAtThreshold(kept,{low:0.2,middle:0.5,high:0.8}[cut]);
  return [['正しく紫の籠に入った花',tp],['間違って紫の籠に入った花',fp],
   ['ほかの籠に入って正しかった花',tn],['見逃した紫札の花',fn]];
 },[{cut:'low'},{cut:'middle'},{cut:'high'}]);
const tied=[{p:0.9,label:1},{p:0.5,label:1},{p:0.5,label:0},{p:0.1,label:0}];
const sets={kept,tied};
const summarize=measurement('境目を一番上から下へ移すと、正しく拾う割合と拾い違いの割合が変わります。取り置いた花と、紫札と別の札が同じ点になった四本の見本で、それぞれの曲がり方を見よう。',
 [['set','試す花',{kept:'取り置いた20本',tied:'同じ点がある四本の見本'}]],
 ({set})=>{
  const rows=sets[set],{points,auc}=rankingCurve(rows);
  const atHalf=rankingAtThreshold(rows,0.5);
  return [['見込みを区切れる場所の数',points.length],['曲線と下の軸の間の広さ',rounded(auc)],
   ['境目を50％に固定して当たった割合',percent((atHalf.tp+atHalf.tn)/rows.length)]];
 },[{set:'kept'},{set:'tied'}],({set})=>{
  const {points}=rankingCurve(sets[set]);
  const caption='横は別の花を拾った割合、縦は紫札の花を拾った割合。境目を動かした結果を線でつなぐ。';
  return {caption,render(document){
   const box=document.createElement('div');
   drawQuestChart(box,{caption,ticks:[[0,0],[0.5,50],[1,100]],series:[
    {points:[[0,0],[1,1]],color:'#8e3f25',dash:[6,4]},
    {points:points.map(({fpr,tpr})=>[fpr,tpr]),color:'#24598c'},
   ]});
   box.querySelector('figcaption')?.remove();
   return box;
  }};
 });
const calibration=measurement('同じ順で花を並べても、一つずつの見込みが変わることがあります。見込みを出す前に点を半分や二倍に替え、見込みの帯に入った花で、実際どれだけ当たったかを比べよう。',
 [['divisor','見込みを出す前の点',{small:'半分にする',normal:'そのまま',large:'二倍にする'}]],
 ({divisor})=>{
  const {rows,brier,bins}=irisCalibrationResult('test',{small:2,normal:1,large:0.5}[divisor]);
  const groups=bins.filter(row=>row.count).map(({index,count,mean,positive})=>
   [(index*25)+'〜'+((index+1)*25)+'％の帯',count+'本、見込みの平均 '+percent(mean)+'、実際に紫札だった割合 '+percent(positive/count)]);
  return [['曲線と下の軸の間の広さ',rounded(rankingCurve(rows).auc)],
   ['見込みと結果の差を二乗して平均',rounded(brier)],...groups];
 },[{divisor:'normal'},{divisor:'small'},{divisor:'large'}]);

export const observatoryFlowerRankingPlay={
 'observatory-probability-ranking':changingConditions([odds,learn,tuning,thresholds,summarize,calibration]),
};
