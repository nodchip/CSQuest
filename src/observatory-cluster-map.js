import {closestCluster,clusterDistanceSquared} from './clustering.js';
import {irisPartition} from './iris-learning.js';
import {observationRandom} from './observation-random.js';
import {drawQuestChart} from './quest-chart.js';

export const clusterMapRoundCards=[
 'それぞれの水晶を、いま一番近い中心の組に入れる',
 '水晶の種類の正解を使って組を決める',
 '組に入った水晶の二つの測定値を、それぞれ平均して中心を置き直す',
 '中心が動かなくなるまで、割り当てと置き直しを繰り返す',
];
export const clusterMapStartsCards=[
 '同じ水晶でも、初めの中心によって違う組に落ち着くことがある',
 '中心が動かなくなったなら、どんな分け方よりも必ずよい',
 '同じ個数の組を作るなら、距離の二乗の合計が小さい結果を選べる',
 '最初の中心から遠い水晶を選びやすくして、中心が近くに偏るのを抑える方法がある',
];
export const clusterMapScaleCards=[
 '縦の目盛だけを10倍にすると、縦の差が距離に強く効く',
 'すべての方向を同じ数倍にしただけでも、必ず近い順が変わる',
 '測り方だけを変えた二つの結果で、距離の二乗の合計をそのまま良し悪しの比較に使う',
 '長さと光のどちらの差を重く見るかを考え、計算に使う尺度を選ぶ',
];
export const clusterMapNumberCards=[
 '組の数を増やすと、この比較では中心からの二乗距離の合計が下がった',
 '二乗距離の合計が小さいので、増やせるだけ組を増やすのが常に正しい',
 '同じ組の中の近さと、ほかの組との離れ方を使って、分け方を比べられる',
 '組の数は、見つけたまとまりを何に使うかによっても決まる',
];
export const clusterMapSpeciesCards=[
 '最初から種名を渡して、同じ種の花を必ず同じ組にする',
 '組の番号を入れ替えても、どの花とどの花が同じ組かは変わらない',
 '種名は組が決まってから照らし合わせて、混ざり方を調べる',
 '測定値が近い組は、植物の種名と完全には一致しないことがある',
];

const rectangle=[[1,1],[1,3],[9,1],[9,3]],starts=[[0,2],[0,1]];
const exact=(choice,expected)=>choice.length===expected.length&&expected.every(i=>choice.includes(i));
const average=values=>values.reduce((sum,value)=>sum+value,0)/values.length;
const display=value=>String(Number(value.toFixed(3)));
const pair=values=>'('+values.map(display).join('、')+')';

export function clusterLloyd(points,initial){
 let centers=initial.map(point=>[...point]);
 const history=[];
 for(let iteration=0;iteration<=100;iteration++){
  const membership=points.map(point=>closestCluster(point,centers));
  const error=points.reduce((sum,point,index)=>sum+clusterDistanceSquared(point,centers[membership[index]]),0);
  history.push({centers,membership,error});
  const next=centers.map((center,group)=>{
   const members=points.filter((_,index)=>membership[index]===group);
   return members.length?center.map((_,axis)=>average(members.map(point=>point[axis]))):center;
  });
  if(next.every((point,index)=>point.every((value,axis)=>value===centers[index][axis]))){
   return {centers,membership,error,history};
  }
  centers=next;
 }
 throw new RangeError('この資料の分け方は100回で収束しませんでした。');
}

export function clusterSeedingWeights(points,centers){
 return points.map(point=>Math.min(...centers.map(center=>clusterDistanceSquared(point,center))));
}

export function initialClusterCenters(points,count,seed){
 const random=observationRandom(seed),selected=[points[Math.floor(random()*points.length)]];
 while(selected.length<count){
  const weights=clusterSeedingWeights(points,selected);
  const total=weights.reduce((sum,weight)=>sum+weight,0);
  if(total===0)throw new RangeError('異なる初期中心が足りません。');
  let position=random()*total;
  const chosen=weights.findIndex(weight=>(position-=weight)<0);
  selected.push(points[chosen]);
 }
 return selected;
}

export function clusterSilhouette(points,membership){
 const groups=new Set(membership);
 if(groups.size<2)return null;
 return average(points.map((point,index)=>{
  const distances=points.map(other=>Math.sqrt(clusterDistanceSquared(point,other)));
  const within=distances.filter((_,other)=>other!==index&&membership[other]===membership[index]);
  if(!within.length)return 0;
  const a=average(within);
  const b=Math.min(...[...groups].filter(group=>group!==membership[index]).map(group=>
   average(distances.filter((_,other)=>membership[other]===group))));
  return Math.max(a,b)>0?(b-a)/Math.max(a,b):0;
 }));
}

export function irisUnlabeledGroups(){
 const {train}=irisPartition(),points=train.map(row=>row.slice(0,2));
 return [2,3,4].map(count=>{
  const fits=[11,29,43,59,101].map(seed=>clusterLloyd(points,initialClusterCenters(points,count,seed)));
  const best=fits.reduce((previous,fit)=>fit.error<previous.error?fit:previous);
  return {count,centers:best.centers,membership:best.membership,error:best.error,silhouette:clusterSilhouette(points,best.membership)};
 });
}

const groups=(result,points)=>result.centers.map((center,group)=>({center,
 points:points.filter((_,index)=>result.membership[index]===group)}));
function rectangleFits(scale){
 const points=rectangle.map(([x,y])=>[x,y*scale]);
 return {points,results:starts.map(ids=>clusterLloyd(points,ids.map(index=>points[index])))};
}

export function runClusterMapRounds(choice){
 const {points,results:[result]}=rectangleFits(1);
 return {ok:exact(choice,[0,2,3]),lines:[
  '測った４点は '+points.map(pair).join('・')+'。最初に横に離れた２つを中心にします。',
  ...result.history.map(({centers,membership,error},index)=>'更新 '+index+' 回後。中心は '+centers.map(pair).join('・')+
   '。点を順に組 '+membership.map(group=>group+1).join('・')+' に入れたとき、距離の二乗の合計は '+display(error)+'。'),
  '最後の中心は割り当てた水晶の平均です。中心の場所に、元の水晶があるとは限りません。',
 ]};
}

export function runClusterMapStarts(choice){
 const {points,results}=rectangleFits(1),names=['横に離して置く','縦に離して置く'];
 const plot=results.map((result,index)=>({name:names[index],groups:groups(result,points)}));
 const weights=clusterSeedingWeights(points,[points[0]]);
 return {ok:exact(choice,[0,2,3]),plot,lines:[
  ...results.map((result,index)=>names[index]+'。最後の中心 '+result.centers.map(pair).join('・')+
   '。距離の二乗の合計は '+result.error+'。'),
  ...plot.map(({name,groups})=>name+'。'+groups.map(({points},index)=>'組 '+(index+1)+' の点 '+points.map(pair).join('・')).join('。')+'。'),
  'k-means++ では、すでに置いた中で最も近い中心までの二乗距離を重みにします。左下を先に選んだ例では、４点の重みは '+weights.join('・')+' です。',
 ]};
}

export function drawClusterMap(report,plot){
 for(const {name,groups} of plot){
  drawQuestChart(report,{
   caption:name+'。横軸と縦軸は水晶の二つの測定値。丸は組１、四角は組２。',
   ticks:[[0,0],[.5,5],[1,10]],verticalTicks:[[0,0],[.5,2],[1,4]],
   series:groups.map(({points},group)=>({points:points.map(([x,y])=>[x/10,y/4]),
    color:group?'#8e3f25':'#24598c',line:false,marker:group?'square':'circle'})),
  });
 }
}

export function runClusterMapScale(choice){
 return {ok:exact(choice,[0,3]),lines:[
  ...[1,10].map(scale=>{
   const {results:[horizontal,vertical]}=rectangleFits(scale);
   return '縦の目盛を '+scale+' 倍。左右に分けると二乗距離の合計 '+horizontal.error+'、上下に分けると '+vertical.error+'。';
  }),
  '同じデータでも、一方の目盛の比が変わると距離に対する寄与が変わります。単位の差をそろえるために、標準化を使う場合もあります。',
 ]};
}

export function runClusterMapNumber(choice){
 return {ok:exact(choice,[0,2,3]),lines:[
  ...irisUnlabeledGroups().map(({count,error,silhouette})=>'組 '+count+' 個。二乗距離の合計 '+display(error)+
   '。組の中の近さと外の離れ方を比べた値 '+display(silhouette)+'。'),
  'この値をシルエット係数と呼びます。点ごとに、一番近い別の組への平均距離から、同じ組のほかの点への平均距離を引き、大きい側の距離で割ります。',
  '組を増やせば点に近い中心を置きやすくなります。使いたいまとまりの大きさも考えて個数を決めます。',
 ]};
}

export function runClusterMapSpecies(choice){
 const {test}=irisPartition(),result=irisUnlabeledGroups()[0];
 const testMembership=test.map(row=>closestCluster(row.slice(0,2),result.centers));
 return {ok:exact(choice,[1,2,3]),lines:[
  '種名は学習に渡さず、花弁の長さと幅で２組を作りました。訓練に使わなかった20件の種名をあとから照らし合わせます。',
  ...result.centers.map((center,group)=>{
   const records=test.filter((_,index)=>testMembership[index]===group);
   const positive=records.filter(row=>row[2]===1).length;
   return '組 '+(group+1)+'。中心 '+pair(center)+' mm。ヴァーシカラー '+(records.length-positive)+' 件、ヴァージニカ '+positive+' 件。';
  }),
  '種名が分からないまま似た測定値を見つける方法と、種名を手本にして予測する方法では、学び方が違います。',
 ]};
}
