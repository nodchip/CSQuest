import {irisCalibrationResult} from './iris-calibration.js';
import {irisLogisticCandidates,irisLogisticEvaluate} from './iris-logistic.js';
import {logisticWorkshopTrace} from './logistic-workshop.js';
import {drawPercentageChart} from './quest-percentage-chart.js';
import {rocRanking} from './roc-curve.js';

export const rankingOddsCards=[
 '花弁の長さと幅から、係数を使って合計点を求める',
 '合計点はそのまま確率なので、０未満や１より大きい値も確率になる',
 '点が０なら、ヴァージニカである確率は 0.5 になる',
 '点が高いほど、ヴァージニカである確率は高くなる',
];
export const rankingTrainCards=[
 '損失が増える向きを求め、その逆向きに係数と切片を更新する',
 '今の係数と切片で、手本ごとの点を求める',
 '正しい種類に割り当てた確率から対数損失を求める',
 '点をシグモイド関数で確率に変換する',
];
export const rankingFitCards=irisLogisticCandidates.map(({lambda,steps})=>'罰則の強さ '+lambda+'、更新 '+steps+' 回');
export const rankingThresholdCards=[
 '見逃しと誤判定を合わせると、この記録では 0.5 のほうが 0.8 より少ない',
 'この記録では、0.8 だとヴァージニカ以外の花を拾わずにすんだ',
 'しきい値を上げると、ヴァージニカと判定する花が増える',
 'しきい値は花ごとの予測確率を学び直さずに変えられる',
];
export const rankingRocCards=[
 '横軸はヴァージニカ以外を誤って拾った割合、縦軸はヴァージニカを拾えた割合',
 'AUC は、しきい値を 0.5 に固定したときの正解率と同じ',
 '同点の陽性と陰性のペアは、並び順を比べる計算で半分の点とする',
 'この記録では、ヴァージニカの点がヴァージニカ以外の点をすべて上回っている',
];
export const rankingCalibrationCards=[
 '確率の大小関係が同じでも、確率の値が実際の割合に合うかは変わりうる',
 'AUC が同じなら、確率の値もすべて同じである',
 '確率を使うなら、同じ見込みを出した花の中で実際に当たった割合も見る',
 '20件の結果だけで、別の場所の花にも確率が合うと保証できる',
];

const exact=(choice,expected)=>choice.length===expected.length&&expected.every(index=>choice.includes(index));
const fixed=value=>value.toFixed(3);
const percent=value=>Math.round(value*100)+'％';

export function rankingAtThreshold(rows,threshold){
 let tp=0,fp=0,tn=0,fn=0;
 for(const {p,label} of rows){
  if(label===1){
   if(p>=threshold)tp++;
   else fn++;
  }else if(p>=threshold)fp++;
  else tn++;
 }
 return {tp,fp,tn,fn,tpr:tp+fn?tp/(tp+fn):null,fpr:fp+tn?fp/(fp+tn):null};
}

export function rankingCurve(rows){
 const thresholds=[Infinity,...new Set(rows.map(({p})=>p).sort((a,b)=>b-a))];
 const points=thresholds.map(threshold=>({threshold,...rankingAtThreshold(rows,threshold)}));
 if(points[0].tpr===null||points[0].fpr===null)throw new RangeError('ROC 曲線には陽性と陰性の両方が必要です。');
 const auc=points.slice(1).reduce((area,{tpr,fpr},index)=>{
  const previous=points[index];
  return area+(fpr-previous.fpr)*(tpr+previous.tpr)/2;
 },0);
 return {points,auc};
}

export function runRankingOdds(choice){
 const points=[-Math.log(4),0,Math.log(4)];
 return {ok:exact(choice,[0,2,3]),lines:[
  '点 z は、切片に、測定値とそれぞれの係数を掛けた値を足したものです。',
  ...points.map(point=>{
   const odds=Math.exp(point),p=odds/(1+odds);
   return '点 '+fixed(point)+'。ヴァージニカとそれ以外の見込みの比は '+fixed(odds)+' 対１。ヴァージニカの確率は '+percent(p)+'。';
  }),
  'この点は見込みの比（オッズ）の自然対数です。シグモイド関数 1 ÷ (1 ＋ e⁻ᶻ) で、０から１の間の値にします。',
 ]};
}

export function runRankingTrain(choice){
 const answer=[1,3,2,0],trace=logisticWorkshopTrace('mixed',0,3),first=trace[0];
 return {ok:choice.length===answer.length&&answer.every((index,step)=>choice[step]===index),lines:[
  '４枚の手本で、係数も切片も０なら、最初の確率はどれも 0.5 です。',
  '正しい種類に割り当てた確率の自然対数にマイナスを付けた値を平均します。これが対数損失です。',
  '係数の勾配は、ヴァージニカの確率から正解の値（０か１）を引き、入力を掛けた値の平均です。最初は '+fixed(first.dw)+'。切片の勾配は '+fixed(first.db)+'。',
  ...trace.map(({step,w,b,logLoss})=>step+'回更新後。係数 '+fixed(w)+'、切片 '+fixed(b)+'、対数損失 '+fixed(logLoss)+'。'),
  'この例では学習率を 0.5 とし、今の係数・切片から勾配に学習率を掛けた分を引いて、繰り返します。',
 ]};
}

export function runRankingFit(choice){
 const scores=irisLogisticCandidates.map((_,index)=>irisLogisticEvaluate(index,'validation').loss);
 const best=scores.indexOf(Math.min(...scores));
 return {ok:exact(choice,[best]),lines:[
  ...scores.map((loss,index)=>rankingFitCards[index]+'。検証の対数損失 '+fixed(loss)+'。'),
  'アヤメは花弁の長さと幅を訓練用の記録だけで標準化して学習しました。検証の対数損失が最も小さい組み合わせを固定します。',
 ]};
}

export function runRankingThresholds(choice){
 const {rows}=irisCalibrationResult('test',1);
 return {ok:exact(choice,[1,3]),lines:[
  ...[0.2,0.5,0.8].map(threshold=>{
   const {tp,fp,tn,fn}=rankingAtThreshold(rows,threshold);
   return 'しきい値 '+threshold+'。ヴァージニカを正しく拾う '+tp+'、ほかの花を誤って拾う '+fp+
    '、ほかの花を正しく除く '+tn+'、ヴァージニカを見逃す '+fn+' 件。';
  }),
  'この20件では、0.5 と 0.8 を比べると、0.8 で誤って拾う花が減り、見逃しは同じでした。実際に使うしきい値は、最終テストを開く前に決めます。',
 ]};
}

export function runRankingRoc(choice){
 const {rows}=irisCalibrationResult('test',1),{points,auc}=rankingCurve(rows);
 return {ok:exact(choice,[0,2,3]),plot:points,lines:[
  'しきい値を最大の点より上にすると、何も拾わないので両方０％です。下げると確率が同じ花は一緒に拾います。',
  ...points.slice(1).map(({threshold,tpr,fpr})=>'しきい値 '+threshold.toFixed(5)+'。誤って拾う割合 '+percent(fpr)+'、正しく拾う割合 '+percent(tpr)+'。'),
  '曲線の下の面積（AUC）は '+fixed(auc)+'。この20件ではヴァージニカ10件の確率が、ほかの花10件の確率よりすべて高くなりました。',
  '別の小さな例で、陽性の点が９と５、陰性が５と１なら、４組の比較のうち３勝と１同点。AUC は '+fixed(rocRanking('tied').auc)+' です。',
 ]};
}

export function drawRankingRoc(report,plot){
 drawPercentageChart(report,{
  caption:'ROC 曲線。横軸は誤って拾った割合、縦軸は正しく拾った割合（％）。実線はアヤメの判定、破線は偶然の順位の目安。',
  ticks:[0,50,100].map(value=>[value/100,value]),
  series:[
   {points:[[0,0],[1,1]],color:'#8e3f25',dash:[6,4]},
   {points:plot.map(({fpr,tpr})=>[fpr,tpr]),color:'#24598c',dash:[]},
  ],
 });
}

export function runRankingCalibration(choice){
 const values=[0.5,1,2].map(divisor=>({divisor,...irisCalibrationResult('test',divisor)}));
 const bins=values[1].bins.filter(group=>group.count>0);
 return {ok:exact(choice,[0,2]),lines:[
  '点を正の数で割ってから確率に変換しても、並び順は同じです。点を小さくすると確率は50％に近づきます。',
  ...values.map(({divisor,rows,brier,loss,correct})=>'点を '+divisor+' で割ると、AUC '+fixed(rankingCurve(rows).auc)+
   '、0.5 での正解 '+correct+' / 20 件、確率と正解の平均二乗誤差 '+fixed(brier)+'、対数損失 '+fixed(loss)+'。'),
  ...bins.map(({index,count,mean,positive})=>'変換なし。'+index*25+'〜'+(index+1)*25+'％の帯に '+count+
   ' 件あり、予測確率の平均は '+percent(mean)+'、実際のヴァージニカの割合は '+percent(positive/count)+'。'),
  '予測確率が実際の割合に合うかを校正と呼びます。各帯の件数が少ないので、この結果だけで校正がよいとは言えません。',
 ]};
}
