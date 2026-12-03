import {multiplyMatrices} from './matrix-product.js';

const times=[-2,-1,0,1,2];
const observations=[4,0,3,8,10];
const features=x=>[1,x,x*x-2];
const design=times.map(features);
const transpose=design[0].map((_,j)=>design.map(row=>row[j]));
const dot=(a,b)=>a.reduce((sum,value,i)=>sum+value*b[i],0);
const normal=multiplyMatrices(transpose,design);
const rhs=transpose.map(row=>dot(row,observations));
const format=values=>'('+values.join(', ')+')';

export function calibrationResult(coefficients){
 const fitted=design.map(row=>dot(row,coefficients));
 const residuals=observations.map((value,i)=>value-fitted[i]);
 return {fitted,residuals,sse:dot(residuals,residuals),innerProducts:transpose.map(row=>dot(row,residuals))};
}

export function calibrationFit(penalty){
 const coefficients=rhs.map((value,i)=>value/(normal[i][i]+(i===2?penalty:0)));
 const result=calibrationResult(coefficients);
 return {
  coefficients,...result,
  loss:result.sse+penalty*coefficients[2]**2,
  prediction:dot(features(3),coefficients),
 };
}

function trial(choices,answer,describe){
 return {choices,answer,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['試す札を一つ選びましょう。']};
  return {ok:selected[0]===answer,...describe(selected[0])};
 }};
}

const ordinary=calibrationFit(0);
const ridge=calibrationFit(14);
const orderChoices=[
 '罰の強さを０と14にして、それぞれ明るさの記録に係数を当てはめる',
 '時間から二乗の列を作る。１の列、時間の列と一緒に並べる',
 '新しい時刻の特徴を同じ方法で作り、二つの予測を測定値と比べる',
 '新しい時刻で観測した明るさを先に手本へ混ぜ、当てはめる',
];
const orderAnswer=[1,0,2];

export const calibrationTrials={
 likelihood:trial([
  '候補の式に、明るさの残差の絶対値の合計を使う',
  '一つの観測の予測は a+bx+cz。独立で同じ正規誤差なので、残差の二乗を全観測について足した値を小さくする',
  '説明に使う x と z の値を先に足し、残差の和だけが零になる式にする',
 ],1,index=>({
  lines:[
   ['モデルでは、正規密度の指数に各残差の二乗が入ります。','説明する値が二つあっても、各観測に対する残差は一つです。','二つの特徴には別々の係数があり、全ての残差を二乗してから足します。'][index],
   '説明変数を並べた行列を X、観測を y、係数を β とします。平均０、分散１の独立な正規誤差なら、対数尤度は定数から ‖y−Xβ‖²/2 を引いた値です。',
  ],
 })),
 coefficients:trial([
  '係数は (5,2,1)。XᵀX の対角が (5,10,14)、Xᵀy が (25,20,14) なので成分ごとに割る',
  '係数は (25,20,14)。Xᵀy をそのまま係数にする',
  '係数は (5,2,0)。三つ目の列は他の列と直交するので無視できる',
 ],0,index=>{
  const beta=[ordinary.coefficients,rhs,[5,2,0]][index];
  return {lines:[
   'XᵀX の対角は '+format(normal.map((row,i)=>row[i]))+'。列は互いに直交するため、他の成分は０です。Xᵀy は '+format(rhs)+' です。',
   '選んだ係数での予測は '+format(calibrationResult(beta).fitted)+' です。',
   '二乗和の傾きがすべて零になる条件は XᵀXβ = Xᵀy。この行列は対角で、どの対角値も正なので、成分ごとに割って一つの解を得られます。',
  ]};
 }),
 projection:trial([
  '残差の合計が零なら、三つの列と直交するか確かめずに最小といえる',
  '係数を減らし、予測したベクトルと観測のベクトルを直交させる',
  '残差と、X の三つの列との内積をすべて零にする。観測を列が張る空間へ直交射影した点が予測になる',
 ],2,index=>({
  lines:[
   'この記録に最も合う予測は '+format(ordinary.fitted)+'。残差は '+format(ordinary.residuals)+'。三列と残差との内積は '+format(ordinary.innerProducts)+' です。',
   ['残差の合計を零にすると、１の列との内積が零です。残りの列も別々に確かめます。','直交するのは、観測から予測を引いた残差と、予測を作れる空間です。','任意の列の線形結合にも残差が直交するため、予測は作れる空間の中で観測に最も近い点です。'][index],
   '例えば c を１から０にすると、残差二乗和は10から '+calibrationResult([5,2,0]).sse+' になります。別の係数による予測との差と残差が直交しているので、その差の二乗が誤差に加わります。',
  ],
 })),
 prior:trial([
  '二乗誤差に 14c² を足す。事後分布は尤度と事前密度を掛けて作るため、対数にすると二つの効果が足される',
  '二乗誤差から 14c² を引く。事前分布の中心は零なので、大きな c ほど評価する',
  '分散が 1/14 なら、二乗誤差に c²/14 を足す',
 ],0,index=>({
  lines:[
   ['分散の逆数14を使い、c が中心０から離れるほど罰が大きくなります。','零から離れた c の事前密度は小さくなります。大きな c の方が有利になる符号ではありません。','事前分布の分散が小さいほど、中心から離れる罰は大きくなります。'][index],
   '観測の負の対数尤度は定数に加えて残差二乗和の半分。平均０、分散 1/14 の正規事前分布の負の対数密度は定数に加えて 14c²/2。共通の 1/2 を外すと、二乗和 + 14c² を小さくする問題です。',
  ],
 })),
 map:trial([
  'c だけに14を引いてから、14c=14 の式を解く',
  'c を求める式を (14 + 14)c = 14 に変える。a と b は同じで c=1/2',
  '罰を足すと三つの係数は全部半分になり、(2.5,1,0.5) となる',
 ],1,index=>({
  lines:[
   '罰なしの係数は '+format(ordinary.coefficients)+'、二乗の罰を c に掛けた係数は '+format(ridge.coefficients)+' です。',
   ['定数を係数から引く操作ではありません。c² の項が増えるので、c の傾きに応じた項が加わります。','直交するこの例では、正規方程式に加わるのは c の対角成分だけです。','罰を掛ける係数は c のみで、他の二つは c の列と直交します。'][index],
   'c の方程式は、残差の二乗和と罰の傾きを足して零と置き、2(14c−14) + 28c = 0 から求めます。',
   'ずれの二乗和に14c² を足すと、罰なしで選んだ係数では '+(ordinary.sse+14*ordinary.coefficients[2]**2)+'、最大事後の係数では '+ridge.loss+' です。',
  ],
  plot:{comparison:[ordinary,ridge]},
 })),
 polynomial:trial([
  'x が０なら二乗の列も０として、予測を a だけにする',
  '特徴に二乗が入ると、係数を決めるための最小二乗は使えない',
  'z に x²−2 を使うと、x には曲線で、a、b、c には線形。x=3 なら二乗の列は７',
 ],2,index=>({
  lines:[
   ['この二乗の列は中心化しているので、x=0 では x²−2=−2 です。','x に対して曲線でも、係数 a、b、c は、先に計算した各列に掛かります。','x=3 の行は '+format(features(3))+' です。１に a、３に b、７に c を掛けて足します。'][index],
   '二乗から２を引くと、訓練の五件でその列の平均は０です。同じ式 x²−2 を用いて、まだ当てはめていない時刻の予測もできます。',
  ],
 })),
 order:{
  choices:orderChoices,answer:orderAnswer,
  run(selected){
   const ok=selected.length===orderAnswer.length&&orderAnswer.every((value,i)=>selected[i]===value);
   if(!ok)return {ok:false,lines:['二乗の列を作ってから、記録で係数を求めます。最後に取り置いた時刻を使います。']};
   return {ok:true,lines:[
    '同じ記録で、罰を付けない場合と、罰を14にする場合を試しました。',
    'x=3 の予測は罰なしで '+ordinary.prediction+'、最大事後で '+ridge.prediction+'。別に測った値15との差の二乗は '+(ordinary.prediction-15)**2+' と '+(ridge.prediction-15)**2+' です。',
    '今回の記録では、罰を付けないときにずれの二乗和が最小になります。新しい時刻は記録の範囲外です。この一例で、いつも罰を掛けた方がよいとは判断できません。',
   ],plot:{comparison:[ordinary,ridge]}};
  },
 },
};

export function drawCalibrationFit(report,plot){
 if(!plot)return;
 const rows=plot.comparison.map(({coefficients,prediction},i)=>'<tr><th scope="row">'+['罰なし','最大事後'][i]+'</th><td>'+format(coefficients)+'</td><td>'+prediction+'</td></tr>').join('');
 report.insertAdjacentHTML('beforeend','<table class="quest-study-table"><caption>二つの当てはめの結果</caption><thead><tr><th scope="col">方法</th><th scope="col">係数</th><th scope="col">予測</th></tr></thead><tbody>'+rows+'</tbody></table>');
}
