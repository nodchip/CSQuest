export const beamHeight=(x,y)=>x*x+x*y+2*y*y;
export const beamGradient=(x,y)=>[2*x+y,x+4*y];
export const beamPath=t=>[t,t*t];
export const beamVelocity=t=>[1,2*t];
export const beamReadings=(x,y)=>[x*x+y,x*y];
export const beamJacobian=(x,y)=>[[2*x,1],[y,x]];

const dot=([a,b],[c,d])=>a*c+b*d;
const pair=values=>'('+values.join(', ')+')';
const gradient=beamGradient(1,1),velocity=beamVelocity(1);
const jacobian=beamJacobian(1,1);
const effect=jacobian.map(row=>dot(row,velocity));

function trial(choices,answer,describe){
 return {choices,answer,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['試す札を一つ選びましょう。']};
  return {ok:selected[0]===answer,...describe(selected[0])};
 }};
}

export const beamGradientTrials={
 partials:trial([
  'x の偏微分は 2x、y の偏微分は 4y。二つにまたがる xy は両方から外す',
  'x の偏微分は 2x+y、y の偏微分は x+4y。片方を動かすとき、もう片方の値はそのまま使う',
  'どちらも 2x+4y。同時に動かす速さを、両方の偏微分に使う',
 ],1,index=>({lines:[
  ['xy は、片方を固定すると残りの変数に比例する項です。','x を変えるときは y を定数と見て、y を変えるときは x を定数と見ます。','偏微分では、一度に一つの変数だけを動かします。'][index],
  '高さ f(x,y)=x²+xy+2y² の点 (1, 1) で、x だけを h 動かした差商は 3 + h、y だけなら 5 + 2h。h を０へ近づけると勾配は '+pair(gradient)+' です。',
 ],plot:[-0.5,0.5,0.125].map(h=>[h,(beamHeight(1+h,1)-beamHeight(1,1))/h,(beamHeight(1,1+h)-beamHeight(1,1))/h])})),
 direction:trial([
  '向きの大きさにかかわらず、ベクトル (3,4) をそのまま使うので傾きは29',
  'x の傾き３と y の傾き５を足し、すべての向きで８とする',
  '向き (3,4) を長さ１の (3/5,4/5) に直す。勾配との内積は 29/5',
 ],2,index=>({lines:[
  ['一歩あたりの変わり方を比べるには、進む向きを示す矢印の長さを１にします。','x と y へどんな割合で動くかによって、二つの偏微分の寄与が変わります。','横へ進む分と横の明るさの変わり方、縦へ進む分と縦の変わり方をそれぞれ掛け、二つを足します。'][index],
  '方向微分は勾配と単位方向の内積です。(3/5, 4/5) なら '+dot(gradient,[0.6,0.8]).toFixed(1)+'。最も速く増える単位方向は (3, 5) を長さ √34 で割った向きで、傾きは √34 です。',
 ]})),
 level:trial([
  '(5,−3) は勾配と直角なので、その方向の変化率は０。ただし決まった長さだけ直進しても高さが厳密に同じとは限らない',
  '勾配が指す (3,5) は等高線の接線。その方向の変化率は０',
  '方向微分が０なら、一直線にどこまで進んでも高さは変わらない',
 ],0,index=>({lines:[
  ['勾配 (3,5) と向き (5,−3) の内積は０。微小な一歩では一次の変化がありません。','勾配の向きは、その点で一番急に上る向きです。等高線の接線は勾配に直交します。','接線に沿った直線と、曲がった等高線では、明るさの変化が同じとは限りません。'][index],
  'この高さは (1,1) で４。向き (5,−3) のまま、例えば変位 (0.5,−0.3) を加えると高さが '+beamHeight(1.5,0.7).toFixed(2)+' になります。方向微分が０でも、長さのある一歩では二次以上の変化が残ります。',
 ]})),
 path:trial([
  '時刻 t の速さだけを使う。高さの変化率は経路の速さ √5 に等しい',
  '位置 r(t)=(t,t²) の速度は (1,2t)。t=1 で勾配 (3,5) と速度 (1,2) を内積すると13',
  'x と y の偏微分を足し、曲線のどの時刻でも８とする',
 ],1,index=>({lines:[
  ['位置がどの向きに進むかと、その向きで高さがどう変わるかが必要です。','位置の各成分を時刻で微分します。スカラーの高さを経路に沿って微分するには、位置の勾配と速度を内積します。','移動する向きと速さは、t によって変わります。各時刻で経路の速度と勾配を求めます。'][index],
  '速度 r′(1)='+pair(velocity)+'、高さの変化率は '+dot(gradient,velocity)+'。直接 f(t,t²)=t²+t³+2t⁴ を微分しても、t=1 で 2+3+8=13 です。',
 ]})),
 jacobian:trial([
  '読み取りの式を一つにまとめ、スカラーの勾配 (3,5) をそのまま使う',
  '二つの出力にどちらも入力の速さ √5 が伝わる',
  '各出力の勾配を一行ずつ並べる。ヤコビ行列の二行 (2,1)、(1,1) を速度 (1,2) に掛け、二つの変化率 (4,3) を得る',
 ],2,index=>({lines:[
  ['高さ f と測定器の二つの出力は違う関数です。出力ごとに、どの入力に反応するかを調べます。','入力の速度と、各出力の変化率には違いがあります。二つの出力を別々に求めます。','一行目は x²+y、二行目は xy の勾配です。行ごとに速度との内積を取ります。'][index],
  '位置 (1,1) で、ヤコビ行列の行は '+jacobian.map(pair).join(' と ')+'。微小な入力の動きは、この行列で出力の動きに写ります。速度 '+pair(velocity)+' なら出力の変化率は '+pair(effect)+' です。',
 ]})),
};

export function drawBeamSlopes(report,rows){
 if(!rows)return;
 const contents=rows.map(([width,x,y])=>'<tr><th scope="row">'+width+'</th><td>'+x+'</td><td>'+y+'</td></tr>').join('');
 report.insertAdjacentHTML('beforeend','<table class="quest-study-table"><caption>一方だけを動かした差商</caption><thead><tr><th scope="col">幅 h</th><th scope="col">x の傾き</th><th scope="col">y の傾き</th></tr></thead><tbody>'+contents+'</tbody></table>');
}
