import {closestCluster,clusterDistanceSquared} from './clustering.js';
import {irisPartition} from './iris-learning.js';
import {observationRandom} from './observation-random.js';
import {drawQuestChart} from './quest-chart.js';

export const somGridWinnerCards=[
 '各マスが持つ二つの値を、入力の二つの測定値と比べる',
 '地図の中央に最も近いマスを、測定値を見ずに選ぶ',
 '入力との差が最小のマスを勝者とする',
 '勝者が決まってから、地図上でどのマスが近いかを調べる',
];
export const somGridMoveCards=[
 '勝者の値を、入力に近づくように動かす',
 '同じ学習率で比べると、勝者から遠いマスほど強く動かす',
 '近さには、今の測定値の差と、地図上のマスの間隔の二つがある',
 '周りも弱く動かすと、隣り合うマスが似た値を持ちやすくなる',
];
export const somGridScheduleCards=[
 '初めに広い範囲のマスを動かし、後で勝者の周りを細かく調整する',
 '学習率は、各回で値をどれくらい動かすかを変える',
 '周りを動かす広さは、どのくらい離れたマスまで影響が届きやすいかを変える',
 '学習が終わるまで、種名の正解と地図上のマスの番号を合わせる',
];
export const somGridQualityCards=[
 '入力が一番近いマスにどれくらい近いかを調べる',
 '一番近いマスと二番目に近いマスが、地図の上でも隣かを調べる',
 '一つの指標がよければ、もう一つも必ずよい',
 '訓練に入れていない花でも、それぞれの指標を数える',
];
export const somGridReadCards=[
 '同じマスに入った花でも、二つの測定値が完全に同じとは限らない',
 '地図の隣り合うマスは、もとの値でも必ず等しい距離だけ離れている',
 '地図で似た花を探しやすくなる場合があるが、元の値も確認する',
 '種名を学習に使わなくても、種類を開いて地図との関係をあとから調べられる',
];

const side=3;
const positions=Array.from({length:side*side},(_,id)=>[id%side,Math.floor(id/side)]);
const exact=(choice,expected)=>choice.length===expected.length&&expected.every(index=>choice.includes(index));
const display=value=>String(Number(value.toFixed(4)));
const numberPair=values=>'('+values.map(display).join('、')+')';
const mapName=id=>(positions[id][1]+1)+'行'+(positions[id][0]+1)+'列';
const irisMeasures=([length,width])=>[length/70,width/28];

export function somGridStep(weights,input,rate,radius){
 const winner=closestCluster(input,weights);
 const influence=positions.map((position,id)=>{
  if(id===winner)return rate;
  return radius?rate*Math.exp(-clusterDistanceSquared(position,positions[winner])/(2*radius**2)):0;
 });
 const moved=weights.map((point,id)=>point.map((value,axis)=>value+influence[id]*(input[axis]-value)));
 return {winner,influence,moved};
}

export function somGridQuality(points,weights){
 let distance=0,nonadjacent=0;
 const counts=weights.map(()=>0);
 for(const point of points){
  const ranking=weights.map((weight,id)=>({id,error:clusterDistanceSquared(point,weight)})).sort((a,b)=>a.error-b.error);
  const [first,second]=ranking;
  distance+=Math.sqrt(first.error);
  counts[first.id]++;
  if(clusterDistanceSquared(positions[first.id],positions[second.id])!==1)nonadjacent++;
 }
 return {meanDistance:distance/points.length,nonadjacent,counts,total:points.length};
}

const updates=720;
function schedule(step){
 const time=step/(updates-1);
 return {rate:.45*(.06/.45)**time,radius:1.35*(.25/1.35)**time};
}

export function trainSomGrid(points,mode){
 const random=observationRandom(21);
 let weights=positions.map(()=>[random(),random()]);
 const initial=weights;
 for(let step=0;step<updates;step++){
  const input=points[Math.floor(random()*points.length)],{rate,radius}=schedule(step);
  const influenceRadius={winner:0,shrinking:radius,wide:4}[mode];
  weights=somGridStep(weights,input,rate,influenceRadius).moved;
 }
 return {initial,weights};
}

export function runSomGridWinner(choice){
 const points=positions.map(point=>point.map(value=>value/2)),input=[.55,.65],winner=closestCluster(input,points);
 return {ok:exact(choice,[0,2,3]),lines:[
  '新しい観測の二つの値は '+numberPair(input)+'。地図の各マスにも、代表の値が二つあります。',
  ...[1,4,7].map(id=>mapName(id)+' の代表値 '+numberPair(points[id])+'。入力までの二乗距離 '+
   display(clusterDistanceSquared(input,points[id]))+'。'),
  '全９マスを比べると、勝者は '+mapName(winner)+'。マスの行と列は、代表値の二つの成分とは別です。',
 ]};
}

export function runSomGridMove(choice){
 const points=positions.map(point=>point.map(value=>value/2)),input=[.55,.65];
 const {winner,moved,influence}=somGridStep(points,input,.5,1);
 return {ok:exact(choice,[0,2,3]),lines:[
  '学習率は 0.5 です。勝者 '+mapName(winner)+' の近くではよく動き、地図で遠くなるほど変化を弱めます。',
  ...[4,1,0].map(id=>mapName(id)+' は入力との差を '+display(influence[id])+' 倍だけ縮めます。代表値が '+
   numberPair(points[id])+' から '+numberPair(moved[id])+' に動きます。'),
  '勝者との間隔は、地図の上のマスの位置で測っています。',
 ]};
}

export function runSomGridSchedule(choice){
 const {train}=irisPartition(),points=train.map(irisMeasures);
 const {initial,weights}=trainSomGrid(points,'shrinking');
 return {ok:exact(choice,[0,1,2]),plot:[{weights:initial,caption:'訓練前'},{weights,caption:'訓練後'}],lines:[
  'アヤメ60件から種名を外し、花弁の長さを70、幅を28で割ります。この二つの数値で地図を作ります。',
  ...[0,360,719].map(step=>{
   const {rate,radius}=schedule(step);
   return '更新 '+(step+1)+' 回目。学習率 '+display(rate)+'、地図で周りに影響する広さ '+display(radius)+'。';
  }),
  ...weights.map((point,id)=>mapName(id)+' の訓練前 '+numberPair(initial[id])+'、訓練後 '+numberPair(point)+'。'),
 ]};
}

export function drawSomGrid(report,plot){
 const ticks=[[0,0],[.5,'0.5'],[1,1]];
 const rows=[0,1,2].map(axis=>positions.map((_,id)=>id).filter(id=>positions[id][1]===axis));
 const columns=[0,1,2].map(axis=>positions.map((_,id)=>id).filter(id=>positions[id][0]===axis));
 for(const {weights,caption} of plot){
  drawQuestChart(report,{
   caption:caption+'の格子。横は花弁の長さを変換した値、縦は幅を変換した値。地図の同じ行は実線、同じ列は破線。',
   ticks,verticalTicks:ticks,
   series:[...rows.map(ids=>({points:ids.map(id=>weights[id]),color:'#24598c'})),
    ...columns.map(ids=>({points:ids.map(id=>weights[id]),color:'#8e3f25',dash:[5,3]}))],
  });
 }
}

export function runSomGridQuality(choice){
 const {train,test}=irisPartition(),points=train.map(irisMeasures),held=test.map(irisMeasures);
 return {ok:exact(choice,[0,1,3]),lines:[
  ...[['winner','勝者だけを更新'],['shrinking','更新の範囲を狭める'],['wide','広範囲を更新し続ける']].map(([mode,label])=>{
   const {weights}=trainSomGrid(points,mode),score=somGridQuality(held,weights);
   return label+'。最も近いマスまでの平均距離 '+display(score.meanDistance)+
    '。一番目と二番目のマスが地図で隣り合わない花 '+score.nonadjacent+' / '+score.total+' 件。';
  }),
  '二番目までが隣にあれば、近い代表値が地図でも並んでいる目安になります。この課題では上下左右を隣と数えます。',
  '広い範囲を動かし続けると、２つのマスは隣り合いやすくなりましたが、各観測と代表値との距離は大きくなりました。',
 ]};
}

export function runSomGridRead(choice){
 const {train,test}=irisPartition(),{weights}=trainSomGrid(train.map(irisMeasures),'shrinking');
 const groups=weights.map(()=>[0,0]);
 for(const row of test)groups[closestCluster(irisMeasures(row),weights)][row[2]]++;
 return {ok:exact(choice,[0,2,3]),lines:[
  '取り置いた20件を最も近いマスに置き、最後に種名を開きました。',
  ...groups.map(([first,second],id)=>mapName(id)+'。ヴァーシカラー '+first+' 件、ヴァージニカ '+second+' 件。'),
  '同じマスには、元の値が少し違う花も置かれます。地図で厳密な寸法や種名を決めるには、元の記録を確かめます。',
 ]};
}
