const mosaic=[[3,1],[3,-1],[0,0]];
const observations=[[-3,10],[0,10],[3,10]];
const dot=(a,b)=>a.reduce((sum,value,i)=>sum+value*b[i],0);
const vector=values=>'('+values.join(', ')+')';
const matrix=rows=>rows.map(vector).join('、');
const columns=rows=>rows[0].map((_,index)=>rows.map(row=>row[index]));
const gram=rows=>{
 const vectors=columns(rows);
 return vectors.map(a=>vectors.map(b=>dot(a,b)));
};
const mean=values=>values.reduce((sum,value)=>sum+value,0)/values.length;
const average=columns(observations).map(mean);
const centered=observations.map(row=>row.map((value,i)=>value-average[i]));

export function mosaicApproximation(keep){
 const result=mosaic.map(row=>row.map((value,index)=>keep.includes(index)?value:0));
 const error=mosaic.reduce((sum,row,i)=>sum+row.reduce((s,value,j)=>s+(value-result[i][j])**2,0),0);
 return {matrix:result,error};
}

const patterns=Array.from({length:3},(_,band)=>Array.from({length:12},(_,index)=>Math.floor(index/4)===band?.5:0));
const tiles=[-6,6].flatMap(a=>[-2,2].flatMap(b=>[-1,1].map(c=>
 patterns[0].map((v,i)=>10+a*v+b*patterns[1][i]+c*patterns[2][i])
)));
const tileAverage=columns(tiles).map(mean);
const tileCentered=tiles.map(row=>row.map((value,i)=>value-tileAverage[i]));
const variances=patterns.map(axis=>mean(tileCentered.map(row=>dot(row,axis)**2)));

export function compressImageSamples(keep){
 const axes=patterns.slice(0,keep);
 const scores=tileCentered.map(row=>axes.map(axis=>dot(row,axis)));
 const restored=scores.map(row=>tileAverage.map((value,i)=>axes.reduce((sum,axis,j)=>sum+axis[i]*row[j],value)));
 const errors=tiles.map((row,i)=>row.reduce((sum,value,j)=>sum+(value-restored[i][j])**2,0));
 return {scores,restored,errors,variances};
}

function trial(choices,answer,describe){
 return {choices,answer,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['試す計算や記録の方法を一つ選びましょう。']};
  const index=selected[0];
  return {ok:index===answer,lines:describe(index)};
 }};
}

function centeredLoss(axis){
 return centered.reduce((sum,row)=>sum+dot(row,row)-dot(row,axis)**2,0);
}

export const patternTrials={
 singular:trial([
  '長方形の行列なので、対角に見える 3 と −1 が特異値になる',
  '二つの列の長さから √18 と √2。列どうしの内積は０',
  '二つの列の長さの二乗から 18 と 2。そのまま特異値にする',
 ],1,index=>{
  const products=gram(mosaic);
  return [
   '二列の内積を並べた AᵀA の行は '+matrix(products)+' です。',
   index===1?'二本の列は互いに直角です。AᵀA に沿って変わる倍率は18と２で、その平方根が、もとの鏡が伸ばす倍率です。':'単位の入力方向を写したときの長さを調べます。AᵀA の値は、この例ではその長さの二乗です。',
  ];
 }),
 directions:trial([
  '右の方向は (1,0) と (0,1)。それぞれを A で写した後、特異値で割ると左の単位方向になる',
  '左右の方向は両方とも (1,0) と (0,1)。写した後も二成分のまま',
  '各出力を特異値で掛け、長くなった矢印を左の単位方向にする',
 ],0,index=>{
  const [a,b]=columns(mosaic);
  return [
   '右の入力 (1,0) は '+vector(a)+' に、(0,1) は '+vector(b)+' に写ります。',
   index===0?'それぞれの答えを √18、√2 で割ると、三つの数で表した、互いに直角で長さ１の矢印になります。':'入力の右方向は二成分、出力の左方向は三成分です。出力の長さで割ると単位方向になります。',
   '特異値分解 A=UΣVᵀ では、右の方向で入力を読み、特異値で大きさを変え、左の方向へ写します。',
  ];
 }),
 preserve:trial([
  '小さいほうの特異値 √2 の成分だけを残す',
  '二つとも残す。記録には一つしか載せられないが、そのまま両方向を使う',
  '大きいほうの特異値 √18 の成分だけを残す',
 ],2,index=>{
  const result=mosaicApproximation([[1],[0,1],[0]][index]);
  return [
   '残した成分で再現した行は '+matrix(result.matrix)+'。全成分の誤差の二乗和は '+result.error+' です。',
   '二つを残すと誤差は０ですが、今の記録には一方向だけ載せられます。小さい成分を落とすと、二乗和が２だけ増えます。',
   '任意の単位入力 (x,y) について、写した長さの二乗は 18x²+2y²。x²+y²=1 なので、第一方向が最も大きい成分を保てます。',
  ];
 }),
 center:trial([
  '元の記録も、平均を引いた後も、どちらも第二の成分が主な変化を表す',
  '列ごとの平均 (0,10) を引く。元の記録の特異値が大きい向きとは別に、第一の成分が記録どうしの変化を表す',
  '各記録の横の二つの数を平均し、行ごとに別の値を引く',
 ],1,index=>[
  '中心をそろえる前の内積行列は '+matrix(gram(observations))+'。第二方向の大きさは、どの記録にも含まれる10の分です。',
  '列ごとの平均は '+vector(average)+'。引いた後の記録は '+matrix(centered)+' です。',
  index===1?'各列から平均を引いた表で AᵀA を作り、３で割ると、広がりを表す表になります。第一の方向には６の広がりがあり、もう一方は０です。':
   '主成分分析は、各特徴の共通の水準を引いてから、記録どうしで変化する向きを探します。',
 ]),
 residual:trial([
  '第一方向に射影する。中心化後の三つの点が同じ直線に載るので、二乗誤差は０',
  '斜め45度に射影する。二つの特徴が同じ割合で入るので、二乗誤差は必ず０',
  '第二方向に射影する。中心化する前に大きかった値を残せば、二乗誤差は最小',
 ],0,index=>{
  const axis=[[1,0],[Math.SQRT1_2,Math.SQRT1_2],[0,1]][index];
  const error=Math.round(centeredLoss(axis)*100)/100;
  return [
   '選んだ直線へ射影したときの、全記録の誤差の二乗和は '+error+' です。',
   '第一方向の直線なら、各点を一つの数で記録し、平均を足し戻せば元に戻せます。直交射影で移動した距離の二乗を合計し、その誤差が最小になる方向が第一主成分です。',
  ];
 }),
 tiles:trial([
  '一番大きい一方向の係数だけを記録する',
  '一番大きい二方向の係数を記録する',
  '三方向の係数を全部記録する',
 ],1,index=>{
  const count=index+1, result=compressImageSamples(count);
  return [
   '８枚それぞれの12マスを記録しました。中心化した変化のある方向の分散は '+variances.join('、')+'。ほかの方向の分散は０です。',
   '選んだ方法では一枚を '+count+' 個の係数で記録し、戻したときの二乗誤差は、８枚のどれも '+result.errors[0]+' です。',
   '最初の絵の各帯は、元の濃さ '+[tiles[0][0],tiles[0][4],tiles[0][8]].join('・')+' から '+[result.restored[0][0],result.restored[0][4],result.restored[0][8]].join('・')+' に戻ります。',
   '条件は二乗誤差を１以下にして、係数をできるだけ少なくすることです。上の二方向を残すと、変化の大きさの約97.6％を残せます。',
  ];
 }),
};
