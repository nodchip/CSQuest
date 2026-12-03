export const penaltyObjectiveCards=[
 'λ が０のときは、訓練の平均二乗誤差だけで係数を決める',
 'L1 の罰則には、係数の絶対値の和を使う',
 'L2 の罰則には、係数の二乗の和を使う',
 'この装置では、基準の明るさを表す切片も罰する',
];
export const penaltyCoefficientCards=[
 'λ が１なら、この例の L1 は風の係数を０にする',
 'λ が１なら、この例の L2 は風の係数を０にする',
 'この例では、独立に振った温度と風の係数を一つずつ計算できる',
 '同じ手本でも、L1 と L2 で温度の係数が変わる',
];
export const penaltyScaleCards=[
 '風を10倍の目盛で表すと、同じ予測でも風の係数は10分の１になる',
 '罰則の計算には係数の大きさが関わるので、目盛をそろえる意味がある',
 '温度と風が連動すると、一方の係数を変えて残った誤差が、もう一方の係数に影響する',
 '温度と風が連動しても、それぞれの係数を独立に求める式がそのまま使える',
];
export const penaltyValidationCards=[
 '罰則をかけない予測を選ぶ。訓練誤差だけを使う',
 'L1 で λ が１の予測を選ぶ。検証の平均二乗誤差を使う',
 'L1 で λ が３の予測を選ぶ。係数を小さくできるほど検証誤差も小さくなる',
 '選んだ予測を、係数の調整にも方式の選択にも使わなかった観測で調べる',
];

const settings=[[-1,-1],[-1,1],[1,-1],[1,1]];
const training=settings.map(([heat,wind])=>({features:[heat,wind],light:10+3*heat+wind}));
const validation=settings.map(([heat,wind])=>({features:[heat,wind],light:10+2*heat}));
const heldOut=settings.map(([heat,wind])=>({features:[heat/2,wind/2],light:10+heat+wind/2}));
const correlated=settings.map(([heat,shift])=>({features:[heat,heat+shift],light:10+2*heat+shift}));
const changedUnits=training.map(({features:[heat,wind],light})=>({features:[heat,10*wind],light}));
export {training,validation,correlated,changedUnits};
const mean=values=>values.reduce((total,value)=>total+value,0)/values.length;
const round=value=>String(Number(value.toFixed(4)));
const exact=(choice,answer)=>choice.length===answer.length&&answer.every(index=>choice.includes(index));
const recordLine=({features:[heat,wind],light})=>'温度 '+heat+'、風 '+wind+'。実測 '+light+' 目盛。';

// The objective uses half the mean square. This makes λ the L1 threshold
// and the extra L2 term in each coordinate's denominator.
export function fitPenaltyModel(records,method,strength){
 const centers=[0,1].map(feature=>mean(records.map(row=>row.features[feature])));
 const lightCenter=mean(records.map(row=>row.light));
 const rows=records.map(row=>({
  features:row.features.map((value,feature)=>value-centers[feature]),
  light:row.light-lightCenter,
 }));
 const squares=[0,1].map(feature=>mean(rows.map(row=>row.features[feature]**2)));
 const weights=[0,0];
 for(let sweep=0;sweep<100;sweep++){
  const previous=[...weights];
  for(const feature of [0,1]){
   const other=1-feature;
   const score=mean(rows.map(row=>row.features[feature]*(row.light-weights[other]*row.features[other])));
   if(method==='l1'){
    weights[feature]=Math.sign(score)*Math.max(Math.abs(score)-strength,0)/squares[feature];
   }else{
    weights[feature]=score/(squares[feature]+strength);
   }
  }
  if(weights.every((weight,feature)=>Math.abs(weight-previous[feature])<1e-12)){
   return {weights,baseline:lightCenter-weights[0]*centers[0]-weights[1]*centers[1]};
  }
 }
 throw new RangeError('この計算例では係数が収束しませんでした。');
}

export function penaltyErrors(records,model,method,strength){
 const mse=mean(records.map(({features,light})=>
  (model.baseline+model.weights[0]*features[0]+model.weights[1]*features[1]-light)**2));
 const penalty=strength*model.weights.reduce((sum,weight)=>
  sum+(method==='l1'?Math.abs(weight):weight**2/2),0);
 return {mse,penalty,total:mse/2+penalty};
}

function coefficientLine({weights,baseline}){
 return '基準 '+round(baseline)+'、温度の係数 '+round(weights[0])+'、風の係数 '+round(weights[1]);
}

export function runPenaltyObjective(choice){
 const noPenalty=fitPenaltyModel(training,'l1',0);
 const lines=training.map(recordLine);
 lines.push('予測値は、基準の明るさ ＋ 温度の係数 × 温度 ＋ 風の係数 × 風です。');
 lines.push('罰則なしで適合すると、'+coefficientLine(noPenalty)+'。この予測の訓練誤差は０です。');
 lines.push('最小にする式は、平均二乗誤差の半分に罰則を足した値です。λ は罰則の強さで、切片には罰則をかけません。');
 for(const method of ['l1','l2']){
  const cost=penaltyErrors(training,noPenalty,method,1);
  lines.push(method==='l1'?'λ が１の L1。|3| ＋ |1| で、罰則は '+cost.penalty+'。':
   'λ が１の L2。二乗和 (3² ＋ 1²) の半分で、罰則は '+cost.penalty+'。');
 }
 return {ok:exact(choice,[0,1,2]),lines};
}

export function runPenaltyCoefficients(choice){
 const lines=['この手本では温度と風の積の平均が０、各特徴の二乗の平均が１です。罰則がないときの係数をそれぞれに使えます。'];
 for(const method of ['l1','l2']){
  const model=fitPenaltyModel(training,method,1),cost=penaltyErrors(training,model,method,1);
  lines.push(method.toUpperCase()+' で λ が１。'+coefficientLine(model)+'。誤差の半分 '+round(cost.mse/2)+
   '、罰則 '+round(cost.penalty)+'、合計 '+round(cost.total)+'。');
 }
 lines.push('L1 は係数の大きさから１を引き、残りがなければ０にします。L2 は係数を (1 ＋ 1) で割ります。');
 return {ok:exact(choice,[0,2,3]),lines};
}

export function runPenaltyScale(choice){
 const oldUnits=fitPenaltyModel(training,'l1',1),newUnits=fitPenaltyModel(changedUnits,'l1',1);
 const l1=fitPenaltyModel(correlated,'l1',0.5),l2=fitPenaltyModel(correlated,'l2',1);
 return {ok:exact(choice,[0,1,2]),lines:[
  '風の目盛だけを10倍にすると、同じ予測をするには風の係数を10分の１にします。',
  '実際に L1 で学習し直すと、λ が１でも風の係数は元の目盛で '+round(oldUnits.weights[1])+
   '、10倍の目盛で '+round(newUnits.weights[1])+'（元の目盛に戻すと '+round(10*newUnits.weights[1])+'）です。',
  '次は風が温度と連動する四つの記録です。',
  ...correlated.map(recordLine),
  '風が温度と連動する別の記録では、温度と風の積の平均が１です。片方を固定して残りの誤差からもう片方を直し、交互に繰り返します。',
  '連動した記録で、L1 の λ が 0.5 なら'+coefficientLine(l1)+'。L2 の λ が１なら'+coefficientLine(l2)+'。',
 ]};
}

export function runPenaltyValidation(choice){
 const lines=[];
 for(const [method,strength] of [['l1',0],['l1',0.5],['l1',1],['l1',3],['l2',1]]){
  const model=fitPenaltyModel(training,method,strength);
  const train=penaltyErrors(training,model,method,strength),valid=penaltyErrors(validation,model,method,strength);
  lines.push((strength===0?'罰則なし':method.toUpperCase()+' で λ が '+strength)+
   '。訓練の平均二乗誤差 '+round(train.mse)+'、検証の平均二乗誤差 '+round(valid.mse)+'。');
 }
 lines.push('この検証では L1 で λ が１の予測が最小です。λ が３では、温度の違いまで予測に使えなくなります。');
 const selected=fitPenaltyModel(training,'l1',1);
 const testError=penaltyErrors(heldOut,selected,'l1',1).mse;
 lines.push('検証は罰則の選択に使いました。選んだ予測を最後に別の観測４件だけで試すと、平均二乗誤差は '+round(testError)+' でした。');
 return {ok:exact(choice,[1,3]),lines};
}
