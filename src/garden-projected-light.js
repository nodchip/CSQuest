const first=[1,1,0],second=[1,0,1],target=[4,1,0];
const dot=(a,b)=>a.reduce((sum,value,index)=>sum+value*b[index],0);
const subtract=(a,b)=>a.map((value,index)=>value-b[index]);
const scale=(v,k)=>v.map(value=>value*k);
const vector=values=>'('+values.join(', ')+')';

export function removeProjection(input,direction){
 const square=dot(direction,direction);
 if(square===0)throw new RangeError('射影先には零でない方向が必要です。');
 const factor=dot(input,direction)/square;
 return {factor,remainder:subtract(input,scale(direction,factor))};
}

export function projectionTrial(basis,coefficients){
 const point=basis[0].map((value,index)=>value*coefficients[0]+basis[1][index]*coefficients[1]);
 const residual=subtract(target,point);
 return {point,residual,error:dot(residual,residual),dots:basis.map(axis=>dot(axis,residual))};
}

const original=[first,second];
const orthogonal=[first,scale(removeProjection(second,first).remainder,2)];
const nearest=projectionTrial(original,[2,1]);
const individual=[dot(target,first)/dot(first,first),dot(target,second)/dot(second,second)];

function trial(choices,answer,explain){
 return {choices,answer,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['調べる計算を一つ選びましょう。']};
  const index=selected[0];
  return {ok:index===answer,lines:explain(index)};
 }};
}

export const projectionTrials={
 orthogonalize:trial([
  'v から u をそのまま引く',
  'v の中の u 方向の分だけを引く。係数は (v・u) ÷ (u・u) で、今回は 1/2',
  'v から何も引かず、u と v をそのまま直交する二方向にする',
 ],1,index=>{
  const amount=[1,removeProjection(second,first).factor,0][index];
  const remainder=subtract(second,scale(first,amount));
  return [
   '選んだ係数は '+amount+'、残りは '+vector(remainder)+'。u との内積は '+dot(first,remainder)+' です。',
   'u 方向の射影を v から除く方法がグラム・シュミットの直交化です。この例の正しい残りを２倍して、直交する第二の矢印 '+vector(orthogonal[1])+' を使います。',
  ];
 }),
 dependent:trial([
  '残った零ベクトルを長さ１に直し、次の基底にする',
  '最初の矢印も、二本目の矢印も基底から外す',
  '二本目の矢印は最初の実数倍なので、加えずに次の候補へ進む',
 ],2,index=>{
  const result=removeProjection(scale(first,2),first);
  return [
   '二本目が '+vector(scale(first,2))+' なら、引く量は u の '+result.factor+' 倍で、残りは '+vector(result.remainder)+' です。',
   index===2?'この矢印を足しても、今の組み合わせで作れない向きは増えません。残りが長さ０なので、それを加えずに進みます。':
    '残りが零なら、その矢印を長さ１にはできません。最初の非零の矢印は一方向を作ります。',
  ];
 }),
 project:trial([
  'p = 2.5u + 0.5q。各係数は、b との内積を、その矢印の長さの二乗で割る',
  'p = 5u + 3q。内積をそのまま係数にする',
  'p = 2.5u。最初の直交方向への成分だけを使う',
 ],0,index=>{
  const coefficients=[[2.5,.5],[5,3],[2.5,0]][index];
  const result=projectionTrial(orthogonal,coefficients);
  return [
   'その組で作る点は '+vector(result.point)+'。目標との差は '+vector(result.residual)+' です。',
   'b と u の内積は５、u の長さの二乗は２。b と q の内積は３、q の長さの二乗は６。二方向が直交しているので、それぞれの成分を足せます。',
  ];
 }),
 residual:trial([
  '射影した点 p が平面のすべての矢印に直交する',
  'p が平面にあり、残差 b−p が平面のすべての矢印に直交する',
  'b と p が同じ長さなら、残差はどの方向でもよい',
 ],1,index=>[
  '目標の '+vector(target)+' と射影候補 '+vector(nearest.point)+' の差は '+vector(nearest.residual)+' です。',
  index===1?'残差と u、残差と v の内積はそれぞれ０です。したがって、平面内のどの組合せとの内積も０です。':
   '平面内の点を選ぶことと、その点から目標へ伸びる差の矢印が平面に直交することを確かめます。',
 ]),
 normal:trial([
  'u と v のそれぞれに独立に射影する。係数は (2.5, 2)',
  '右辺の値をそのまま係数にする。係数は (5, 4)',
  '2s+t=5 と s+2t=4 を同時に満たす (2, 1) を使う',
 ],2,index=>{
  const choices=[individual,[5,4],[2,1]];
  const result=projectionTrial(original,choices[index]);
  return [
   'その係数で '+vector(result.point)+' を作ると、残差と u、残差と v の内積は順に '+vector(result.dots)+' です。',
   'u と v が直交しないので、二方向の係数を同時に求めます。残差と両方向の内積が０という二つの条件を、正規方程式 AᵀA x = Aᵀb と書きます。',
  ];
 }),
 leastSquares:trial([
  'p = 2u+v。誤差の二乗和は３で、同じ平面でこれより小さい点はない',
  'p = 1.5u+v。三つの差を足すと０なので、誤差の二乗和も最小',
  'p = 2.5u+2v。各方向を別々に選んだので、この二乗和が必ず最小',
 ],0,index=>{
  const coefficients=[[2,1],[1.5,1],individual][index];
  const result=projectionTrial(original,coefficients);
  const change=subtract(result.point,nearest.point);
  return [
   '選んだ点は '+vector(result.point)+'。残差は '+vector(result.residual)+' で、二乗和は '+result.error+' です。',
   '直交射影の点では、差の二乗和は '+nearest.error+'。そこから別の点に動くと、その移動と最初の残差は直交します。',
   'この候補では '+nearest.error+' に、移動の長さの二乗 '+dot(change,change)+' を足した値が誤差の二乗和です。射影の点が最小二乗の解になります。',
  ];
 }),
};
