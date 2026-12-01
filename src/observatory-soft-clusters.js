import {gaussianLogDensity} from './gaussian-mixture.js';
import {closestCluster} from './clustering.js';
import {clusterLloyd} from './observatory-cluster-map.js';

export const mixtureModelCards=[
 '二つの発光源が、それぞれ中心と広がりの違う正規分布で観測を生む',
 '混合比は、観測する前にそれぞれの源から来ると見込む割合',
 '二つの密度を足すときは、混合比の違いを無視してよい',
 '二つの源から同じ明るさが出ることがある',
];
export const mixtureExpectationCards=[
 '観測した値に対して、源ごとの密度にその源の混合比を掛ける',
 '一番近い平均の源にだけ１を割り当て、ほかの源は必ず０とする',
 '出した値の合計で割り、一つの観測について二つの割合を合わせて１にする',
 '平均の近さに加え、広がりと混合比も、どちらの割合が大きいかに影響する',
];
export const mixtureMaximizationCards=[
 '各観測がその源に属する割合を重みとし、重み付きの平均を求める',
 '広がりを更新するときも、平均は更新する前の値だけを使う',
 '更新した平均からのずれを二乗し、同じ重みを使って分散を求める',
 '各源について、所属の割合を全観測で平均して、次の混合比にする',
];
export const mixtureRepeatCards=[
 '更新した平均・分散・混合比で、観測の所属の割合を求め直す',
 '対数尤度が上がらなくなったら、あらゆる初め方の中で最良だと分かる',
 '二つの源を同じ条件から始めると、同じままになって分かれないことがある',
 '分散が０に近い一つの源を１点に置くことを防ぐため、下限を設ける方法がある',
];
export const mixtureCompareCards=[
 'k-means は、学習後の平均に近い順に一つの組を出す',
 '混合モデルの所属の割合は、発光源を実際に見届けた観測記録と同じである',
 '混合モデルは、広がりや混合比も使うので、近い平均だけで決める場合と結果が変わりうる',
 '１に近い割合が出ても、二つの源という仮定が現実に合うかは別に確かめる',
];

const observations=[1,1.4,1.7,2,2.3,2.6,3,4.5,5.5,7,8.5,10.5];
const initial=[{mean:2,variance:.36,weight:.6},{mean:6,variance:5,weight:.4}];
const identical=initial.map(()=>({mean:4,variance:2,weight:.5}));
const varianceFloor=.04;
const exact=(choice,expected)=>choice.length===expected.length&&expected.every(i=>choice.includes(i));
const number=value=>String(Number(value.toFixed(4)));

export function mixtureEvidence(x,components){
 const scores=components.map(({mean,variance,weight})=>Math.log(weight)+gaussianLogDensity(x,mean,variance));
 const largest=Math.max(...scores),scaled=scores.map(score=>Math.exp(score-largest));
 const denominator=scaled.reduce((sum,value)=>sum+value,0);
 return {responsibilities:scaled.map(value=>value/denominator),logDensity:largest+Math.log(denominator)};
}

export function mixtureUpdate(data,components){
 const posterior=data.map(x=>mixtureEvidence(x,components).responsibilities);
 return components.map((component,index)=>{
  const weights=posterior.map(row=>row[index]),amount=weights.reduce((sum,value)=>sum+value,0);
  if(!amount)return {...component,weight:0};
  const mean=data.reduce((sum,x,i)=>sum+x*weights[i],0)/amount;
  const variance=data.reduce((sum,x,i)=>sum+(x-mean)**2*weights[i],0)/amount;
  return {mean,variance:Math.max(varianceFloor,variance),weight:amount/data.length};
 });
}

export function mixtureTrace(data,start,steps){
 const history=[];
 let components=start;
 for(let step=0;step<=steps;step++){
  const logLikelihood=data.reduce((sum,x)=>sum+mixtureEvidence(x,components).logDensity,0);
  history.push({step,components,logLikelihood});
  if(step<steps)components=mixtureUpdate(data,components);
 }
 return history;
}

function componentReport(components){
 return components.map(({mean,variance,weight},index)=>'源 '+(index+1)+'。平均 '+number(mean)+
  '、分散 '+number(variance)+'、混合比 '+number(weight)+'。');
}

export function runMixtureModel(choice){
 return {ok:exact(choice,[0,1,3]),lines:[
  '観測した明るさは '+observations.join('・')+'。どちらの発光源かは観測していません。',
  ...componentReport(initial),
  '一つの観測について、各源の密度にその混合比を掛け、二つを足した値が混合モデルの密度です。',
  '混合比は源ごとの出やすさです。分散が大きいと、源から出る値の範囲が広がります。',
 ]};
}

export function runMixtureExpectation(choice){
 const x=3.6,{responsibilities,logDensity}=mixtureEvidence(x,initial);
 const weighted=initial.map(({mean,variance,weight})=>weight*Math.exp(gaussianLogDensity(x,mean,variance)));
 return {ok:exact(choice,[0,2,3]),lines:[
  '明るさ '+x+'。密度に混合比を掛けると、源１は '+number(weighted[0])+'、源２は '+number(weighted[1])+'。',
  '合計 '+number(Math.exp(logDensity))+' で割ると、源１は '+number(responsibilities[0])+'、源２は '+number(responsibilities[1])+'。',
  '平均だけを見ると源１が近いですが、源２のほうが広いので、この値での所属の割合は源２のほうが大きいです。',
  '観測ごとにこの割合を求めるのが E ステップです。',
 ]};
}

export function runMixtureMaximization(choice){
 const updated=mixtureUpdate(observations,initial);
 return {ok:exact(choice,[0,2,3]),lines:[
  'E ステップで得た割合を観測ごとの重みとして使います。源ごとの重みの合計は '+updated.map(({weight})=>number(weight*observations.length)).join(' と ')+' です。',
  ...componentReport(updated),
  '重み付き平均を出し、その新しい平均からのずれの二乗を同じ重みで平均します。源の重みの合計を観測の数で割り、次の混合比にします。',
  'これが M ステップです。２つの源について平均、分散、比率が変わりました。',
 ]};
}

export function runMixtureRepeat(choice){
 const runs=[initial,identical].map(start=>mixtureTrace(observations,start,20));
 return {ok:exact(choice,[0,2,3]),lines:[
  ...runs.map((history,index)=>(index===0?'離して開始':'同じ条件から開始')+'。対数尤度は '+[0,1,2,6,20].map(step=>
   step+'回 '+number(history[step].logLikelihood)).join(' → ')+'。'),
  '同じ条件で始めた二つの源は、20回後も平均が '+number(runs[1].at(-1).components[0].mean)+' で同じです。',
  'この計算では分散を 0.04 未満にしません。分散を限りなく小さくすると、一つの観測の密度だけを極端に大きくできるためです。',
  '対数尤度は、各観測での混合の密度の対数を足したものです。違う開始条件で同じ値になるとは限りません。',
 ]};
}

export function runMixtureCompare(choice){
 const {components}=mixtureTrace(observations,initial,20).at(-1);
 const {centers}=clusterLloyd(observations.map(x=>[x]),[[2],[6]]);
 return {ok:exact(choice,[0,2,3]),lines:[
  '同じ12件から、近い中心で分ける方法でできた中心は '+centers.map(([x])=>number(x)).join(' と ')+'。混合モデルの平均は '+components.map(c=>number(c.mean)).join(' と ')+'。',
  ...[2.1,3.4,4,8.8].map(x=>{
   const {responsibilities}=mixtureEvidence(x,components);
   return '新しい値 '+x+'。近い中心で分ける方法は組 '+(closestCluster([x],centers)+1)+'。混合モデルの源１と源２の割合はおよそ '+
    responsibilities.map(number).join(' と ')+'。';
  }),
  '組の番号と源の名前は計算の目印です。混合モデルの割合は、仮定した分布から計算しています。',
 ]};
}
