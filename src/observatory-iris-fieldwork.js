import {irisFit,irisLearningEvaluate,irisLearningMethods,irisPartition,irisPredict} from './iris-learning.js';
import {irisLeakMetrics} from './iris-leakage.js';

export const flowerFeatureCards=[
 '花弁の長さを入力にする',
 '花弁の幅を入力にする',
 'ヴァーシカラーかヴァージニカかを出力する',
 '正解の種類を入力に含め、そのまま出力する',
];
export const flowerSplitCards=[
 '訓練用の記録で、分類の境界や測定値の変換を決める',
 '検証用の記録で、分類方法と使う近傍の数を選ぶ',
 '選んだ方法を固定してから、取り置いたテスト用の記録で評価する',
 '最初にテストで方法を選んでから、同じ記録で最後の成績を測る',
];
export const flowerModelCards=irisLearningMethods.map(method=>method.name);
export const flowerNeighborCounts=[1,3,5,59];
export const flowerNeighborCards=flowerNeighborCounts.map(count=>'近い '+count+' 件の種類を使う');
export const flowerMetricCards=[
 '正解率は、20件のうち正しく分類できた件数の割合',
 '適合率は、ヴァージニカと予測した中で実際にその種だった割合',
 '再現率は、実際のヴァージニカのうち拾えた割合',
 'ヴァージニカだと一度も予測しなかった方式の適合率は、いつでも100％になる',
];
export const flowerLeakCards=[
 'モデルの変換基準は訓練用の記録だけで決める',
 'テスト結果を見て方法を変えると、同じテストは最終評価のための未使用記録ではなくなる',
 '先にテスト用も足して変換基準を決めても、種類の正解を見なければ公平に評価できる',
 'テストの結果はこの記録の範囲での成績で、別の地域や別の種類にはそのまま当てはまらない',
];

export function irisFieldworkNeighbor(model,row,k){
 if(k===1)return irisPredict(model,row);
 const ranked=model.train.map(known=>({
  label:known[2],distance:[0,1].reduce((sum,index)=>sum+
   (row[index]-known[index])**2/(model.method===3?model.variances[index]:1),0),
 }));
 ranked.sort((a,b)=>a.distance-b.distance);
 return Number(ranked.slice(0,k).reduce((votes,item)=>votes+item.label,0)>k/2);
}

export function flowerValidationByCount(){
 const {train,validation}=irisPartition(),model=irisFit(3,train);
 return flowerNeighborCounts.map(count=>({count,correct:validation.filter(row=>irisFieldworkNeighbor(model,row,count)===row[2]).length,total:validation.length}));
}

export function flowerMetrics({tp,tn,fp,fn}){
 const total=tp+tn+fp+fn;
 return {total,accuracy:total?(tp+tn)/total:null,error:total?(fp+fn)/total:null,precision:tp+fp?tp/(tp+fp):null,recall:tp+fn?tp/(tp+fn):null};
}

const exact=(choice,expected)=>choice.length===expected.length&&expected.every(index=>choice.includes(index));
const decimal=value=>value.toFixed(2);
const names=['ヴァーシカラー','ヴァージニカ'];

export function runFlowerFeatures(choice){
 const {train}=irisPartition();
 return {ok:exact(choice,[0,1,2]),lines:[
  ...[train[0],train.find(row=>row[2]===1)].map(([length,width,label])=>
   '長さ '+length+' mm、幅 '+width+' mm。手本の種類は '+names[label]+'。'),
  '新しい花では測定値だけを渡し、どちらの種類かを予測します。',
 ]};
}

export function runFlowerSplit(choice){
 const groups=irisPartition(),labels={train:'訓練',validation:'検証',test:'テスト'};
 return {ok:choice.length===3&&choice.every((answer,index)=>answer===index),lines:[
  ...Object.entries(groups).map(([key,rows])=>labels[key]+'は '+rows.length+' 件。２種類から '+rows.length/2+' 件ずつ取ります。'),
  'どの候補にも同じ訓練・検証用の記録を使います。結果を比べて方法を固定してから、テスト用を開きます。',
 ]};
}

export function runFlowerModel(choice){
 return {ok:exact(choice,[3]),lines:[
  ...flowerModelCards.map((name,index)=>{
   const score=irisLearningEvaluate(index,'validation');
   return name+'は '+score.correct+' / '+score.total+' 件正解。'+(score.threshold===null?'':'境界は '+score.threshold+' mm。');
  }),
  '境界を選ぶ方式は長さまたは幅に境目を置きます。近傍方式は、一番近い訓練例の種類を使います。',
  '標準化では、訓練用の平均から引いた差を訓練用の標準偏差で割り、長さと幅の広がりの違いをそろえます。',
 ]};
}

export function runFlowerNeighbors(choice){
 return {ok:exact(choice,[0]),lines:[
  ...flowerValidationByCount().map(row=>String(row.count)+' 近傍は '+row.correct+' / '+row.total+' 件正解。'),
  '複数件を見る場合は、近い例の多数決で決めます。検証で最も多く当たった件数を選び、テストの前に固定します。',
 ]};
}

export function runFlowerMetrics(choice){
 const score=irisLearningEvaluate(3,'test'),m=flowerMetrics(score);
 const {train}=irisPartition(),model=irisFit(3,train);
 const trainingCorrect=train.filter(row=>irisPredict(model,row)===row[2]).length;
 const baseline=flowerMetrics({tp:0,tn:score.tn+score.fp,fp:0,fn:score.tp+score.fn});
 return {ok:exact(choice,[0,1,2]),lines:[
  'ヴァージニカを陽性として、正しく陽性 '+score.tp+'、誤って陽性 '+score.fp+
   '、見落とし '+score.fn+'、正しく陰性 '+score.tn+' 件です。',
  '正解率 '+score.correct+' / '+m.total+'、誤り率 '+(score.fp+score.fn)+' / '+m.total+'、適合率 '+score.tp+
   ' / '+(score.tp+score.fp)+'、再現率 '+score.tp+' / '+(score.tp+score.fn)+'。',
  '訓練で使った記録に戻ると '+trainingCorrect+' / '+train.length+' 件正解。近くの例を探すときに同じ記録を参照できるので、テストとは意味が違います。',
  'すべてヴァーシカラーとする方式の正解率は '+Math.round(baseline.accuracy*100)+'％。陽性と予測した件数が０なので、適合率は定義できません。',
 ]};
}

export function runFlowerLeak(choice){
 const reports=['train','mixed'].map(method=>({
  method,before:irisLeakMetrics(method,'original'),after:irisLeakMetrics(method,'altered'),
 }));
 return {ok:exact(choice,[0,1,3]),lines:[
  ...reports.map(({method,before,after})=>(method==='train'?'訓練だけを使う':'訓練とテストを混ぜる')+
   '方式。テスト１件の測定値を変えると、長さの基準となる平均は '+decimal(before.means[0])+' → '+decimal(after.means[0])+' mm。'),
  'テストを混ぜると、評価する記録が変換基準に影響します。',
  'ここでは公開済みの100件を固定して分けました。将来の花の成績は、別に測定して確認する必要があります。',
 ]};
}
