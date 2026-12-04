import {drawQuestChart} from './quest-chart.js';

export function polarLightPoint(radius,angle){
 return [radius*Math.cos(angle),radius*Math.sin(angle)].map(value=>Math.abs(value)<1e-12?0:value);
}

export const orbitPoint=angle=>[3*Math.cos(angle),2*Math.sin(angle)];
export const rollingLightPoint=angle=>[angle-Math.sin(angle),1-Math.cos(angle)];

function trace(point,max=2*Math.PI){
 return Array.from({length:97},(_,step)=>point(step*max/96));
}

export function pathPlot(point,caption,{x0=-4,x1=4,y0=-4,y1=4,max=2*Math.PI,marks=[]}={}){
 const normalize=([x,y])=>[(x-x0)/(x1-x0),(y-y0)/(y1-y0)];
 const ticks=(a,b)=>[[0,a],[0.5,(a+b)/2],[1,b]];
 return {
  caption,ticks:ticks(x0,x1),verticalTicks:ticks(y0,y1),equalScale:true,
  series:[
   {color:'#a46a21',marker:'none',points:trace(point,max).map(normalize)},
   {color:'#244e7d',line:false,points:marks.map(normalize)},
  ],
 };
}

function trial(choices,answer,describe){
 return {choices,answer,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['試す札を一つ選びましょう。']};
  return {ok:selected[0]===answer,...describe(selected[0])};
 }};
}

export const orbitLightTrials={
 ellipse:trial([
  'どれも半径3の円を描く。縦の式を考えなくてもよい',
  'どれも同じ楕円をたどる。−t なら向きが逆、2t なら同じ向きで同じ一周を半分の時間で回る',
  '2t にすると曲線も二倍の大きさになり、向きも逆になる',
 ],1,index=>({lines:[
  ['横は3まで、縦は2まで広がります。二つの式は別の座標を表します。','形を決める横と縦の式は同じ種類で、時刻と位置の対応だけが変わります。','角度の増え方を変えても、横と縦の最大の広がりはそのままです。'][index],
  'x = 3 cos t、y = 2 sin t から (x/3)² + (y/2)² = 1。通常は t=0 の (3, 0) から t=π/2 の (0, 2) へ進みます。−t では下へ出発し、2t では上へ出発して一周の時間が半分になります。',
 ],plot:pathPlot(orbitPoint,'横軸 x、縦軸 y。楕円は右端 (3, 0)、上端 (0, 2)、左端 (−3, 0)、下端 (0, −2) を通ります。',{marks:[[3,0],[0,2],[-3,0],[0,-2]]})})),
 rolling:trial([
  '光は車輪の中心にいるので、曲がらず地面から1の高さを進む',
  '車輪が一周すると光は必ず出発した位置に戻る',
  '光は最初に (0, 0)、半周で (π, 2)、一周で (2π, 0)。車輪が移動した分だけ、同じ高さの別の地点に来る',
 ],2,index=>({lines:[
  ['光は車輪の縁についているため、中心が進む動きと、縁が回る動きが重なります。','一周すると車輪上の同じ場所に戻りますが、車輪の中心は 2π 進んでいます。','横の t は車輪が進んだ距離、−sin t は中心から見た横の動きです。'][index],
  '縁の光は x = t − sin t、y = 1 − cos t をたどり、この曲線をサイクロイドと呼びます。動く向きの成分は (1 − cos t, sin t)。地面に触れる t=0 と t=2π で両成分は0です。',
 ],plot:pathPlot(rollingLightPoint,'横軸 x、縦軸 y。サイクロイドの一つの山。左端 (0, 0) から中央 (π, 2) に上がり、右端 (2π, 0) に下ります。',{x0:0,x1:7,y0:-1,y1:6,marks:[[0,0],[Math.PI,2],[2*Math.PI,0]]})})),
 signs:trial([
  '(r, θ) = (−2, π/2) も (2, 3π/2) も直交座標では (0, −2)',
  '負の半径があれば、同じ方向に距離を2だけ進む。結果は (0, 2)',
  '角度は座標の右からの移動量。直交座標は (−2, π/2)',
 ],0,index=>({lines:[
  ['負の r は、角度 θ を向いた矢印と反対側へ進むことを表します。','半径の符号を変えると、同じ方向の反対側に移ります。','直交座標はそれぞれ r cos θ、r sin θ で求めます。'][index],
  'どちらも直交座標は '+pair(polarLightPoint(-2,Math.PI/2))+'。同じ極座標に角度 2π を足しても位置は同じです。r が0なら、角度によらず原点を表します。',
 ]})),
 spiral:trial([
  '角度が大きくても半径が2で一定なので円になる',
  '最初から一周まで半径も広がる。θ=π/2 は (0, π/2)、θ=π は (−π, 0)、最後は (2π, 0)',
  '角度が一周して0と同じ向きになるので、最後は必ず原点に戻る',
 ],1,index=>({lines:[
  ['ここでは r = θ。角度が変われば原点からの距離も増えます。','直交座標には x = θ cos θ、y = θ sin θ を使います。','向きが同じでも、最初の半径0と最後の半径 2π は異なります。'][index],
  '角度を一周動かすと、角度とともに原点から遠ざかるらせんになります。同じ向きになっても半径を比べれば位置が分かります。',
 ],plot:pathPlot(angle=>polarLightPoint(angle,angle),'横軸 x、縦軸 y。らせんは原点から上へ回り、(0, π/2)、(−π, 0)、(0, −3π/2) を経て (2π, 0) に着きます。',{x0:-7,x1:7,y0:-7,y1:7,marks:[0,Math.PI/2,Math.PI,3*Math.PI/2,2*Math.PI].map(a=>polarLightPoint(a,a))})})),
 convert:trial([
  'r が2以下なので、どの角度でも原点を中心とする半径2の円',
  'y 方向に距離2ずらした半径1の円',
  'r² = 2r sin θ から x² + y² = 2y。中心 (0, 1)、半径1の円',
 ],2,index=>({lines:[
  ['r は角度ごとに変わります。例えば θ=0 の r は0で、θ=π/2 の r は2です。','中心を求めるには、y を含む項 y² − 2y を平方の形に直します。','r²=x²+y²、r sin θ=y を使います。y² − 2y = (y−1)² − 1 です。'][index],
  '直交座標で x² + (y−1)² = 1 になります。θ を0から π まで動かすと、原点から (1, 1)、(0, 2)、(−1, 1) を経て原点に戻り、円全体を一周します。',
 ],plot:pathPlot(angle=>polarLightPoint(2*Math.sin(angle),angle),'横軸 x、縦軸 y。原点を通る輪。中心は (0, 1)、最も高い点は (0, 2)、左右の端は (−1, 1)、(1, 1) です。',{x0:-2,x1:2,y0:-1,y1:3,max:Math.PI,marks:[[0,0],[1,1],[0,2],[-1,1]]})})),
};

function pair(values){
 return '('+values.join(', ')+')';
}

export function drawOrbitLight(report,plot){
 if(plot)drawQuestChart(report,plot);
}
