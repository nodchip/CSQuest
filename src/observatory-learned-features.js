import {deepForward,deepMetrics,deepTrain} from './deep-features.js';
import {drawQuestChart} from './quest-chart.js';

export const learnedForwardCards=[
 '一段目に二つの入力を渡し、二つの内部の値を計算する',
 '正しい種類をはじめに入力し、すべての段でそのまま使う',
 '一段目の値を二段目に渡して、別の二つの値に変える',
 '二段目の値を使って、最後に種類１の確率を出す',
];
export const learnedUpdateCards=[
 '損失を減らすため、出力側の係数だけを更新する',
 '予測した確率と正解を使い、損失を求める',
 '連鎖律を使い、出力側から手前へ勾配を求める',
 '手前の係数も、勾配が示す向きの逆に動かす',
];
export const learnedCurveCards=[
 '横軸は係数を更新した回数、縦軸は訓練での対数損失を示す',
 'この実行では、更新を重ねると訓練の対数損失が小さくなった',
 '訓練での損失が小さければ、見ていない札でも必ず正解する',
 '別の初期値や手本で同じ振る舞いをするかは、別に確かめる',
];
export const learnedSpaceCards=[
 '図の横と縦は、選んだ段の二つの内部の値に対応する',
 '訓練後の二段目では、この例の種類１の２枚が近くに映る',
 '訓練前後で同じ入力なら、途中の段に映る位置も同じになる',
 '訓練の目的が違えば、別の関係が表されることもある',
];
export const learnedTransferCards=[
 '両方の分類を比べるたびに、最終テストの正解で鏡を学ばせ直す',
 '前の依頼で作った中間層を固定し、新しい依頼の２枚だけを１近傍の手本にする',
 '横の明るさを当てる依頼では、元の測定値のほうが、この８枚でよく当たる',
 '縦と横の片方だけが明るいかを当てる依頼では、この８枚では、訓練した二段目の値を使うと正解が増える',
];

const exact=(choice,expected)=>choice.length===expected.length&&expected.every(index=>choice.includes(index));
const display=value=>String(Number(value.toFixed(5)));
const pair=values=>'('+values.map(display).join('、')+')';
const checkpoints=[0,100,1000,2000];
const sample=[[.08,.08],[.92,.08]];
const heldOut=[[.05,.05],[.05,.95],[.95,.05],[.95,.95],[.12,.08],[.12,.92],[.88,.12],[.88,.92]];
const target=([x,y],task)=>task==='horizontal'?Number(x>=.5):Number(x>=.5)^Number(y>=.5);

export function learnedProgress(){
 return checkpoints.map(step=>{
  const {loss,rows}=deepMetrics(deepTrain(step));
  return {step,loss,rows};
 });
}

export function learnedTransfer(view,task){
 const parameters=view==='raw'?null:deepTrain(2000);
 const transform=input=>view==='raw'?input:deepForward(parameters,input)[view];
 const references=sample.map(input=>({vector:transform(input),label:target(input,task)}));
 const rows=heldOut.map(input=>{
  const vector=transform(input);
  const distances=references.map(({vector:known})=>known.reduce((sum,value,index)=>sum+(value-vector[index])**2,0));
  const prediction=references[distances[0]<=distances[1]?0:1].label;
  return {input,vector,distances,prediction,actual:target(input,task)};
 });
 return {rows,correct:rows.filter(row=>row.prediction===row.actual).length};
}

export function runLearnedForward(choice){
 const input=[1,0],initial=deepTrain(0),result=deepForward(initial,input);
 return {ok:exact(choice,[0,2,3]),lines:[
  '横の明るさ１、縦の明るさ０の札を試します。中間の２段は係数を掛けて足し、値を −1 と１の間に変換してから、次の段に渡します。',
  '一段目の二つの値 '+pair(result.first)+'。二段目の二つの値 '+pair(result.second)+'。',
  '最後の点は '+display(result.logit)+' で、シグモイド関数で確率 '+display(result.output)+' になります。',
  '中間の値を、入力の新しい特徴として使えます。この時点では、まだ正解を使って係数を動かしていません。',
 ]};
}

export function runLearnedUpdate(choice){
 const before=deepTrain(0),{grad,loss}=deepMetrics(before);
 const after=before.map((value,index)=>value-grad[index]);
 const layers=[0,6,12].map((index,layer)=>(layer+1)+'段目の係数１つの例。勾配 '+display(grad[index])+
  '、更新 '+display(before[index])+' → '+display(after[index])+'。');
 return {ok:exact(choice,[1,2,3]),lines:[
  '４枚の手本を前に流して損失を求め、出力の変化が各段の係数にどう戻るかを連鎖律で計算します。',
  ...layers,
  'この例では更新前の値から勾配を引きます。１回目の更新で対数損失は '+display(loss)+
   ' → '+display(deepMetrics(after).loss)+' になりました。',
 ]};
}

export function runLearnedCurve(choice){
 const plot=learnedProgress();
 return {ok:exact(choice,[0,1,3]),plot,lines:[
  ...plot.map(({step,loss,rows})=>step+'回更新後。訓練の対数損失 '+display(loss)+'、正解 '+
   rows.filter(row=>Number(row.output>=.5)===row.target).length+' / 4 件。'),
  'この曲線は、同じ４枚の手本にどれくらい合わせられたかを示します。まだ見せていない札の成績は別に確かめます。',
 ]};
}

export function drawLearnedLoss(report,plot){
 drawQuestChart(report,{
  caption:'訓練の対数損失。横軸は係数を更新した回数、縦軸は損失。',
  ticks:[[0,0],[.5,1000],[1,2000]],verticalTicks:[[0,0],[.5,'0.4'],[1,'0.8']],
  series:[{points:plot.map(({step,loss})=>[step/2000,loss/.8]),color:'#24598c'}],
 });
}

export function runLearnedSpace(choice){
 const before=deepMetrics(deepTrain(0)).rows,after=deepMetrics(deepTrain(2000)).rows;
 const plot=[{rows:before,layer:'second',name:'訓練前の二段目'},
  {rows:after,layer:'first',name:'訓練後の一段目'},{rows:after,layer:'second',name:'訓練後の二段目'}];
 return {ok:exact(choice,[0,1,3]),plot,lines:[
  ...after.map(({input,target},index)=>'入力 '+pair(input)+'、正解 '+target+'。訓練前の二段目 '+pair(before[index].second)+
   '、訓練後の一段目 '+pair(after[index].first)+'、訓練後の二段目 '+pair(after[index].second)+'。'),
  '訓練後の二段目で、種類１の２点が重なるほど近くなり、種類０の点は離れた場所にあります。',
 ]};
}

export function drawLearnedSpace(report,plot){
 const ticks=[[0,'−1'],[.5,0],[1,1]];
 for(const {rows,layer,name} of plot){
  drawQuestChart(report,{
   caption:name+'。横と縦は二つの内部の値。丸は種類０、四角は種類１。点が重なることがあります。',
   ticks,verticalTicks:ticks,
   series:[0,1].map(label=>({
    points:rows.filter(row=>row.target===label).map(row=>row[layer].map(value=>(value+1)/2)),
    color:label?'#8e3f25':'#24598c',line:false,marker:label?'square':'circle',
   })),
  });
 }
}

export function runLearnedTransfer(choice){
 const views=[['raw','元の数値'],['first','訓練後の一段目'],['second','訓練後の二段目']];
 const lines=views.map(([view,name])=>{
  const same=learnedTransfer(view,'different'),horizontal=learnedTransfer(view,'horizontal');
  return name+'。片方だけ明るいかを当てると '+same.correct+'/8 件、横が明るいかを当てると '+horizontal.correct+'/8 件。';
 });
 return {ok:exact(choice,[1,2,3]),lines:[
  '最初の訓練で使った４枚とも、新しい手本２枚とも別の８枚で試します。明るさが 0.5 以上を「明るい」とし、２枚の手本から近い１枚を選んで答えます。',
  ...lines,
  '以前の分類に役立った特徴でも、横の明るさだけを知りたい分類には、その情報が分かりにくくなる場合があります。',
 ]};
}
