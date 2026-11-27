import {drawQuestChart} from './quest-chart.js';

const observedLamps=[[-1,1],[0,3],[1,5]];
const dot=(a,b)=>a.reduce((total,value,index)=>total+value*b[index],0);
const pair=values=>'('+values.join(', ')+')';
const tidy=value=>Math.abs(value)<1e-12?0:Number(value.toFixed(6));

export function mirrorArm(base,joint){
 const elbow=[Math.cos(base),Math.sin(base)];
 const tip=[elbow[0]+Math.cos(base+joint),elbow[1]+Math.sin(base+joint)];
 return [elbow,tip];
}

export function mirrorArmJacobian(base,joint){
 const [[x,y],[tipX,tipY]]=mirrorArm(base,joint);
 return [[-tipY,y-tipY],[tipX,tipX-x]];
}

export function lampLineStep(a,b,rate){
 const errors=observedLamps.map(([x,y])=>a+b*x-y);
 const squared=errors.map(error=>error*error);
 const gradient=[2*dot(errors,[1,1,1])/3,2*dot(errors,observedLamps.map(([x])=>x))/3];
 return {loss:(squared[0]+squared[1]+squared[2])/3,gradient,next:[a-rate*gradient[0],b-rate*gradient[1]]};
}

export function squareLightCdf(y){
 return Math.sqrt(Math.min(1,Math.max(0,y)));
}

const start=lampLineStep(0,0,0.25);
const progress=lampLineStep(...start.next,0.25);
const elbowOptions=[[0,Math.PI/2],[Math.PI/2,-Math.PI/2]];
const ticks=[[0,-1],[.5,.5],[1,2]];
const normalize=([x,y])=>[(x+1)/3,(y+1)/3];
const trail=angles=>[[0,0],...mirrorArm(...angles)].map(normalize);

function armPlot(){
 return {
  caption:'横軸 x、縦軸 y。両方とも土台 (0, 0) から始まり、実線は関節 (1, 0)、破線は関節 (0, 1) を経て、先端は同じ (1, 1) に着きます。',
  ticks,verticalTicks:ticks,equalScale:true,
  series:[{color:'#244e7d',points:trail(elbowOptions[0])},{color:'#a46a21',dash:[5,4],points:trail(elbowOptions[1]),marker:'square'}],
 };
}

function trial(choices,answer,describe){
 return {choices,answer,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['試す札を一つ選びましょう。']};
  return {ok:selected[0]===answer,...describe(selected[0])};
 }};
}

export const mirrorArmTrials={
 forward:trial([
  '二本目は常に土台の向きから角度を測る。二つの角度を別々に直交座標へ移して足す',
  '二本目の向きは土台の角度と関節の角度を足す。角度 (0,π/2) では関節 (1,0)、鏡の先端 (1,1)',
  '角度を長さとしてそのまま足す。先端は (0,π/2)',
 ],1,index=>({lines:[
  ['二本目の関節の角度は、一本目の向きからの回転です。まず土台基準の二本目の向きを求めます。','一本目の端から、二本目が向いた方向に長さ１だけ進みます。','角度を横と縦の成分に直すため、余弦と正弦を使います。'][index],
  '根元の角度を a、折れ曲がる角度を b とすると、先端の x は cos a + cos(a+b)、y は sin a + sin(a+b)。角度から先端を求めることを順運動学と呼びます。',
 ]})),
 inverse:trial([
  '(a,b)=(0,π/2) が唯一。関節の位置も同じでなければ先端を合わせられない',
  '角度は距離と同じなので、鏡を (1,1) に置くには (a,b)=(1,1)',
  '(0,π/2) と (π/2,−π/2) の二組。左右に折り曲げる向きが異なっても同じ先端を作る',
 ],2,index=>({lines:[
  ['折れる方向を反対にして根元の角度も調整すると、先端を同じ位置に置けます。','鏡の位置 (1,1) は直交座標です。二つの角度は順運動学の式を満たす必要があります。','鏡の先端を先に決め、そこに届く角度を求めることを逆運動学と呼びます。'][index],
  '先端までの距離を d とすると、二本の単位長の腕で d² = 2 + 2 cos b。目標 (1,1) では d²=2 で、b=π/2 と b=−π/2 のどちらも使えます。それぞれ根元の角度を合わせて、二通りの関節の位置を比べます。',
 ],plot:armPlot()})),
 reach:trial([
  '腕が二本とも長さ１なので、原点からの距離が２より大きい点には届かない。向きに制限がなければ、距離が０から２の点には届く',
  '角度を大きくすれば、距離２を超える点にも届く',
  '腕を折り曲げると距離が１より小さい点には絶対に届かない',
 ],0,index=>({lines:[
  ['二本を伸ばし切ると距離２。逆向きに折り重ねると、先端は原点に戻れます。','回転で向きは変わりますが、二本の長さの合計は２のままです。','二本が同じ長さなら、反対向きに重ねて原点に届くことができます。'][index],
  'この模型は関節の角度を制限せず、障害物がありません。(2,1) は距離 √5 なので届きません。(2,0) では二本とも同じ向きで、ちょうど伸び切ります。',
 ]})),
 motion:trial([
  '伸び切った状態では、先端を横にどちらの向きにもすぐ動かせる',
  'ヤコビ行列で角速度を先端の速度に移す。伸び切った状態では、この瞬間の横向きの速度は０になる',
  '先端の速度は関節の角度そのものに等しく、微分を使わなくてもよい',
 ],1,index=>({lines:[
  ['伸び切ると、小さな回転で初めに変わるのは縦方向です。時間の経過で曲がれば横の位置は変わります。','先端の x、y を二つの角度で偏微分し、各行を角速度と内積します。','先端の位置を返す式を微分して、角速度から位置の変化率を求めます。'][index],
  '角度 (0,0) でヤコビ行列の二行は '+mirrorArmJacobian(0,0).map(row=>pair(row.map(tidy))).join(' と ')+'。独立な二つの方向に先端を動かせない特異な姿勢です。角度 (0,π/2) では二行が '+mirrorArmJacobian(0,Math.PI/2).map(row=>pair(row.map(tidy))).join(' と ')+' になり、両方向を作れます。',
 ]})),
 learning:trial([
  '観測した値を微分し、値が大きい観測だけを増やして合わせる',
  '損失の勾配と同じ向きに２つの係数を変える。誤差が大きい方向なので学習が速く進む',
  '平均二乗誤差を a と b でそれぞれ偏微分し、負の勾配の方向に係数を更新する',
 ],2,index=>({lines:[
  ['観測した値は手本として固定します。予測の係数を変えたときに損失がどう変わるかを求めます。','勾配は損失が増える向きなので、符号を反転して更新します。','平均二乗誤差では残差 e に対し、a の微分に 2e、b の微分に 2ex を使い、観測全体で平均します。'][index],
  '予測 a+bx、手本 (−1,1)、(0,3)、(1,5)。a=b=0 で勾配は (−6, −8/3)。刻み 1/4 で a=3/2、b=2/3。学習用の三点で平均二乗誤差が '+tidy(start.loss)+' から '+tidy(progress.loss)+' に減ります。',
  'この計算で減らしたのは学習に使った点の誤差です。別の観測にも合うかは、取っておいた記録で検証します。',
 ]})),
 probability:trial([
  '0<y<1 では P(Y≤y)=√y。微分して密度を 1/(2√y) とし、０から 1/4 までの確率は 1/2',
  '平方を取っても密度は１のままなので、０から 1/4 の確率は 1/4',
  '元の一様な値が y に届く確率は y なので、変換した値が y に届く確率は y²',
 ],0,index=>({lines:[
  ['X が０以上なので、X²≤y は X≤√y と同じです。累積の確率から密度を求めます。','平方すると、X が小さい側の値が、さらに狭い区間に入ります。密度が変わります。','変換後の条件を、変換前の量 X に戻してから確率を求めます。'][index],
  '元の X は０から１の一様分布です。Y=X² の累積分布関数は区間の中で √y、０より下で０、１より上で１。y=1/4 で '+squareLightCdf(0.25)+'。密度は０の近くで増えますが、０から１の積分は１です。',
 ]})),
};

export function drawMirrorArm(report,plot){
 if(plot)drawQuestChart(report,plot);
}
