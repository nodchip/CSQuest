import {movingAverage,movingValues} from './moving-average.js';
import {drawQuestChart} from './quest-chart.js';

const windLight=[[-3,-1],[-1,-3],[1,3],[3,1]];
const balanced=[[-2,-2],[-2,2],[2,-2],[2,2]];
const directions=[[1,1],[1,0],[1,-1]];
const strength=movingValues.slice(0,7);
const mean=values=>values.reduce((sum,value)=>sum+value,0)/values.length;
const dot=(a,b)=>a.reduce((sum,value,i)=>sum+value*b[i],0);
const pair=values=>'('+values.join(', ')+')';

export function windLightCovariance(points){
 const center=[mean(points.map(([x])=>x)),mean(points.map(([,y])=>y))];
 const centered=points.map(point=>point.map((value,i)=>value-center[i]));
 const vx=mean(centered.map(([x])=>x*x)),vy=mean(centered.map(([,y])=>y*y));
 const cov=mean(centered.map(([x,y])=>x*y));
 return {centered,vx,vy,cov,correlation:vx&&vy?cov/Math.sqrt(vx*vy):null};
}

export function projectionError(points,direction){
 const squaredLength=dot(direction,direction);
 return mean(points.map(point=>dot(point,point)-dot(point,direction)**2/squaredLength));
}

export function windMovingAverages(width){
 return strength.flatMap((_,i)=>{
  const result=movingAverage(strength,i,width);
  return result?[{day:i+1,value:result.mean}]:[];
 });
}

function scatterPlot(points,direction,caption){
 const normalized=p=>p.map(value=>(value+4)/8);
 const ticks=[[0,-4],[.5,0],[1,4]];
 return {
  caption:caption+'。横軸は中心化した風、縦軸は中心化した明るさ。点は '+points.map(pair).join('、')+'。',
  ticks,verticalTicks:ticks,
  series:[
   {color:'#77609d',dash:[4,3],points:[-4,4].map(multiplier=>normalized(direction.map(value=>value*multiplier)))},
   {color:'#244e7d',line:false,points:points.map(normalized)},
  ],
 };
}

function movingPlot(width){
 const smoothed=windMovingAverages(width);
 return {
  caption:'横軸は観測日、縦軸は強さ。実線は元の記録 '+strength.join('、')+'。破線は幅'+width+'の移動平均で、'+smoothed.map(({day,value})=>day+'日目は '+value).join('、')+'。',
  ticks:[[0,1],[.5,4],[1,7]],verticalTicks:[[0,0],[.5,4],[1,8]],
  series:[
   {color:'#244e7d',points:strength.map((value,i)=>[i/6,value/8])},
   {color:'#a17522',dash:[4,3],marker:'square',points:smoothed.map(({day,value})=>[(day-1)/6,value/8])},
  ],
 };
}

function trial(choices,answer,describe){
 return {choices,answer,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['試す札を一つ選びましょう。']};
  return {ok:selected[0]===answer,...describe(selected[0])};
 }};
}

export const patternSummaryTrials={
 correlation:trial([
  '相関は１。正の変化が見えると、全ての点が斜めの直線上にある',
  '相関は 3 ÷ √(5×5) = 0.6。風が強いほど明るさが増える傾向があるが、全ての点が一直線上にはない',
  '共分散が３なので、相関も必ず３',
 ],1,index=>{
  const {vx,vy,cov,correlation}=windLightCovariance(windLight);
  return {lines:[
   '偏差の積の平均は '+cov+'。風と明るさの分散は '+vx+' と '+vy+' です。',
   ['相関が＋１になるには、点が右上がりの直線に完全に乗る必要があります。','共分散をそれぞれの標準偏差の積で割ると '+correlation+' です。','相関は共分散を標準偏差で調整した値です。この例では３を５で割ります。'][index],
   '風の目盛りを100倍にしても、共分散と風の標準偏差に100が掛かるので相関は同じです。これだけで風が明るさの変化を起こしたかは分かりません。',
  ],plot:scatterPlot(windLight,directions[0],'二つの観測値の散布図')};
 }),
 objective:trial([
  '中心化した点の残差の二乗を最小にする。元の長さの二乗は固定なので、軸に写る長さの二乗を最大にする',
  '元の点の x 座標だけを使い、いつも横軸に写す',
  '軸に直交する残差を大きくすると、データが多く残る',
 ],0,index=>({
  lines:[
   ['点を軸に射影すると、射影の成分と残差は直角です。','どの向きへ写すと誤差が少ないか、実際の点の広がりから決めます。','残差は軸の上の数だけでは再現できなかった成分です。'][index],
   '元の長さの二乗は、射影に残る長さの二乗と、残差の長さの二乗を足したもの。残差を小さくするには射影に残る長さを大きくします。',
   '単位方向 u に対する射影の長さの二乗の平均は uᵀCu です。C は中心化した点の共分散行列。これを最大にする方向が第一主成分です。',
  ],
 })),
 directions:trial([
  '横軸。縦の座標を捨てるので、一点当たりの平均二乗誤差は５で最も小さい',
  '右下がり。失う二乗誤差は８で最も小さい',
  '右上がり。失う二乗誤差は２で、元の分散10のうち８を残せる',
 ],2,index=>({
  lines:[
   '右上がり、横軸、右下がりの順に、小さくした後の平均二乗誤差は '+directions.map(v=>projectionError(windLight,v)).join('、')+' です。',
   '広がりを表す表の斜めの欄が５と５、ほかの欄が３と３です。右上がりに見たときは８、もう一つの向きでは２なので、右上がりの方が特徴を多く残せます。',
   '単位方向を二つの固有方向の成分で表すと、残る分散は８と２を成分の二乗で重みづけした値です。二つの重みが足して１になるので、大きい方の８が最大です。',
  ],
  plot:scatterPlot(windLight,[directions[1],directions[2],directions[0]][index],['横軸へ写す','右下がりの軸へ写す','右上がりの軸へ写す'][index]),
 })),
 isotropic:trial([
  '軸ごとの分散が同じで相関が零なら、どの向きも同じ。一本だけ残すと総分散の半分を失う',
  '相関が零なら、すべての情報を一本の軸に残せる',
  '四隅に点があるなら、最も大きい固有値の方向は常に右上がり',
 ],0,index=>({
  lines:[
   '二つの分散は４と４、共分散は０。横軸、右上がり、右下がりに移しても平均二乗誤差は '+directions.map(v=>projectionError(balanced,v)).join('、')+' です。',
   ['どの単位方向でも分散は４です。二次元の広がりに目立つ方向はありません。','分散の大きい特定の軸がないと、一本に減らすときの損失は大きくなります。','四隅の点は縦にも横にも対称です。どの向きに見ても広がりが同じなので、どれか一つを最も特徴を残す向きには選べません。'][index],
   '一部の方向に分散が集中するデータなら、少ない軸でよく再現できます。残る分散と失う分散を見て、何方向残すかを決めます。',
  ],
  plot:scatterPlot(balanced,directions[0],'四方に同じように広がる散布図'),
 })),
 smoothing:trial([
  '中央の８は、どの長さの平均を使ってもそのまま８で残る',
  '中心を同じ日に置くと、幅３では４、幅５では 3.2。窓が長いほど、この短い山は低くなる',
  '幅５では大きい値だけが残るので、中心は幅３より大きくなる',
 ],1,index=>({
  lines:[
   '元の並びは '+strength.join('、')+'。中心の日の値８は、幅３では '+movingAverage(strength,3,3).mean+'、幅５では '+movingAverage(strength,3,5).mean+' です。',
   ['平均を取ると、短い山も周りの値と混ざります。','前後を同じ件数ずつ見るので、真ん中の短い山は周りにも広がります。','窓を広くすると、この例では低い記録が多く入り、平均が下がります。'][index],
   '窓が足りない端の日は、今回の中心付きの平均を表示しません。強風や急な変化が重要なら、元の記録も見られるようにします。',
  ],
  plot:movingPlot(index===0?1:index===1?5:3),
 })),
 live:trial([
  '今日を中心にして、明日とあさっての値も使う',
  '未来の値を０と決めて、今日の前後で平均を取る',
  '今日までの直近３日の平均を使う。これなら計算する時点で手元にある記録だけを使える',
 ],2,index=>({
  lines:[
   ['まだ観測していない明日とあさっての値は、今日の処理に使えません。','将来の値が分からないことと、値が０であることは別です。','過去と今日だけなら、今日の報告を書く時点に間に合います。'][index],
   '４日目なら、後ろ向きの３日分は '+strength.slice(1,4).join('、')+' で平均は '+mean(strength.slice(1,4))+'。中心付きの５日分は６日目までの観測が必要です。',
  ],
 })),
};

export function drawObservationPattern(report,plot){
 if(plot)drawQuestChart(report,plot);
}
