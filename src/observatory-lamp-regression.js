import {regressionComparison,totalError} from './endgame-regression.js';
import {neighborRegressionPoints,neighborRegressionPredict} from './neighbor-regression.js';
import {regressionCases} from './regression.js';

export const lampTaskCards=[
 '水晶を照らした時間を入力にする',
 '明るさの種類を決めるため、暗い・明るいの二つだけを出力する',
 '明るさの目盛を数値として予測する',
 '予測するときに、まだ測っていない明るさも入力にする',
];
export const lampFitCards=[
 '傾きと、時間０での明るさを決めれば、直線の予測ができる',
 '最小二乗では、予測と実測のずれを二乗し、その合計が最も小さい直線を選ぶ',
 '大きく外れた一点を追加しても、最小二乗の直線は動かない',
 'ずれをそのまま足すと、正と負が打ち消し合うことがある',
];
export const lampGradientCards=[
 '今の傾きと切片から、平均二乗誤差が増える方向を計算する',
 '学習率を大きくするほど、誤差は毎回よく減る',
 'その方向とは逆へ、学習率を掛けた分だけ傾きと切片を動かす',
 '両方の新しい値は、更新前の傾きと切片を使って同時に決める',
];
export const lampNeighborCards=[
 '明るさが未知のときは、照らした時間の差で近さを決める',
 '選んだ手本の明るさを平均して予測する',
 '選んだ手本の明るさのうち多数派の種類を答えれば、回帰になる',
 '同じ距離にある手本をどちらから選ぶかで、予測が変わることはない',
];
export const lampErrorCards=[
 '平均絶対誤差は、ずれの大きさを取り、その平均を求める',
 '平均二乗誤差は、ずれの二乗を平均するので、大きい誤りの影響が強くなる',
 '平均二乗誤差の平方根を取ると、明るさの元の単位で示せる',
 'どの誤差を使っても、同じ予測が一番よいと評価される',
];
export const lampHoldoutCards=[
 '予測に使っていない記録で、直線がどれくらい当たるか比べられる',
 '学習範囲より先の時刻では、直線が当たると決めつけず、観測を増やす',
 '大きな値は必ず読み間違いなので、理由を調べずに除く',
 '二乗誤差を小さくする直線でも、どの観測でも当たるとは限らない',
];

const mean=values=>values.reduce((sum,value)=>sum+value,0)/values.length;
export function fitLampLine(points){
 const xMean=mean(points.map(row=>row.x)),yMean=mean(points.map(row=>row.y));
 const spread=points.reduce((sum,row)=>sum+(row.x-xMean)**2,0);
 const covariance=points.reduce((sum,row)=>sum+(row.x-xMean)*(row.y-yMean),0);
 const slope=spread?covariance/spread:0;
 return {slope,intercept:yMean-slope*xMean};
}

export function lampRegressionError(points,{slope,intercept}){
 const errors=points.map(({x,y})=>slope*x+intercept-y);
 const mae=mean(errors.map(error=>Math.abs(error))),mse=mean(errors.map(error=>error**2));
 return {mae,mse,rmse:Math.sqrt(mse)};
}

export function lampGradientTrace(points,rate,steps){
 let slope=0,intercept=0;
 const history=[];
 for(let step=0;step<=steps;step++){
  const errors=points.map(({x,y})=>slope*x+intercept-y);
  history.push({slope,intercept,loss:mean(errors.map(value=>value**2))});
  const slopeGrad=2*mean(points.map((row,index)=>row.x*errors[index])),interceptGrad=2*mean(errors);
  slope-=rate*slopeGrad;
  intercept-=rate*interceptGrad;
 }
 return history;
}

const exact=(choice,expected)=>choice.length===expected.length&&expected.every(i=>choice.includes(i));
const fixed=value=>value.toFixed(2);
const data=regressionCases.regular.points,changed=regressionCases.large.points;
const heldOut=[{x:0.5,y:2},{x:1.5,y:2},{x:2.5,y:4},{x:4,y:5}];

export function runLampTask(choice){
 return {ok:exact(choice,[0,2]),lines:[
  '訓練では、照らした時間と測定した明るさの組を使います。',
  ...data.map(({x,y})=>x+' 時間の手本は明るさ '+y+' 目盛。'),
  '予測するときは、照らした時間に対応する明るさを、目盛の数で答えます。',
 ]};
}

export function runLampFit(choice){
 const lines=[data,changed].map(points=>{
  const line=fitLampLine(points),metric=lampRegressionError(points,line);
  return '３時間で '+points.at(-1).y+' 目盛だった手本。傾き '+fixed(line.slope)+'、切片 '+fixed(line.intercept)+
   '、訓練の平均二乗誤差 '+fixed(metric.mse)+'。';
 });
 lines.push('平均二乗誤差が小さくなるように調整します。大きく外れた値があると、選ぶ直線も動きます。');
 return {ok:exact(choice,[0,1,3]),lines};
}

export function runLampGradient(choice){
 const lines=[0.01,0.1,0.5].map(rate=>{
  const history=lampGradientTrace(data,rate,3),first=history[1];
  return '学習率 '+rate+'。最初の更新で傾き '+fixed(first.slope)+'、切片 '+fixed(first.intercept)+
   '。平均二乗誤差は '+history.map(row=>fixed(row.loss)).join(' → ')+'。';
 });
 lines.push('大きく更新しすぎると、誤差が小さくなる場所を越えて、次の誤差が増えます。');
 return {ok:exact(choice,[0,2,3]),lines};
}

export function runLampNeighbor(choice){
 const lines=[1,3].map(count=>{
  const trial=neighborRegressionPredict(3,count);
  return '３時間の予測。近い '+count+' 件の明るさは '+trial.selected.map(row=>row.y).join('・')+
   '。平均は '+fixed(trial.mean)+' 目盛。';
 });
 lines.push(neighborRegressionPoints[1].x+' 時間と '+neighborRegressionPoints[2].x+' 時間は同じ距離。ここでは短い時間の手本を先に選びます。');
 return {ok:exact(choice,[0,1]),lines};
}

export function runLampError(choice){
 const lines=[0,3].map(guess=>{
  const mae=totalError(regressionComparison,guess,'absolute')/regressionComparison.length;
  const mse=totalError(regressionComparison,guess,'square')/regressionComparison.length;
  return '予測 '+guess+' 目盛なら、平均絶対誤差 '+fixed(mae)+'、平均二乗誤差 '+fixed(mse)+
   '、二乗平均平方根誤差 '+fixed(Math.sqrt(mse))+'。';
 });
 lines.push('この例では平均絶対誤差なら０、平均二乗誤差なら３の予測の方が小さい値になります。');
 return {ok:exact(choice,[0,1,2]),lines};
}

export function runLampHoldout(choice){
 const lines=[data,changed].map(points=>{
  const line=fitLampLine(points),test=lampRegressionError(heldOut,line);
  return '３時間の記録が '+points.at(-1).y+' 目盛だった直線。取り置いた４件で平均絶対誤差 '+fixed(test.mae)+
   '。４時間の予測は '+fixed(4*line.slope+line.intercept)+' 目盛。';
 });
 lines.push('４時間で実際に測ったのは５目盛。訓練に使った０〜３時間の範囲を越えています。');
 return {ok:exact(choice,[0,1,3]),lines};
}
