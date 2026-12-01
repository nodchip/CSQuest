import {bezierAt} from './bezier.js';
import {opIntegral} from './orthogonal-polynomials.js';
import {pbEvaluatePower,pbPower} from './polynomial-bases.js';

const vector=values=>'('+values.join(', ')+')';
const curvePoints=height=>[[0,0],[2,height],[4,0]];
const mix=(a,b,t)=>a.map((value,i)=>(1-t)*value+t*b[i]);

export function splitCurve(height,t){
 const [start,control,end]=curvePoints(height);
 const left=mix(start,control,t),right=mix(control,end,t);
 return {left,right,point:mix(left,right,t)};
}

export function weightedCurvePoint(height,weights){
 return [0,1].map(dimension=>curvePoints(height).reduce((sum,point,index)=>sum+point[dimension]*weights[index],0));
}

function trial(choices,answer,describe){
 return {choices,answer,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['試す札を一つ選びましょう。']};
  const index=selected[0];
  return {ok:index===answer,...describe(index)};
 }};
}

export const bendTrials={
 combine:trial([
  'f+2g = (1+2) + (2−2)t + (1+4)t²',
  'f+2g = 3 + 4t + 5t²。二つの一次の係数はどちらも足す',
  'f+2g = 2 + t + 3t²。二つの式の値をそのまま足す',
 ],0,index=>{
  const [f,g]=[[1,2,1],[1,-1,2]];
  const combinations=[f.map((value,i)=>value+2*g[i]),[3,4,5],f.map((value,i)=>value+g[i])];
  const coefficients=combinations[index];
  return {lines:[
   '選んだ式の定数、t、t² の係数は '+vector(coefficients)+'。t=1/2 のとき '+pbEvaluatePower(coefficients,0.5)+' です。',
   '二次までの式は、三つの係数を並べて矢印と同じように扱えます。g の係数をすべて２倍し、同じ次数の数を足すと (3,0,5) です。',
  ]};
 }),
 basis:trial([
  '1、t、t² と同じ順の係数 (1,2,3) を、そのままベルンシュタインの札に使う',
  'ベルンシュタインの札 (1−t)²、2t(1−t)、t² の係数を (1,2,6) にする',
  '使う三つの札が変わるので、同じ多項式を作ることはできない',
 ],1,index=>{
  const coefficients=[[1,2,3],[1,2,6]][index];
  return {lines:[
   coefficients?'選んだ重みで式を開くと、1、t、t² の係数は '+vector(pbPower(coefficients))+' です。':
    'ベルンシュタインの三枚でも、二次以下のすべての多項式を線形結合で作れます。',
   '標準の札は各次数を直接表します。ベルンシュタインの札で同じ式を表すには、三枚の重みを変えます。',
  ]};
 }),
 inner:trial([
  '1、t、t² は係数が別の位置にあるので、積を積分しても互いに直交する',
  '曲線が途中で一度交われば、その二つの多項式は必ず直交する',
  '区間０から１で積を積分する。1、2t−1、6t²−6t+1 は、異なる二本どうしの内積が０',
 ],2,index=>{
  const samples=index===0?[opIntegral('power',1,2).value]:[
   opIntegral('shifted',0,1).value,opIntegral('shifted',0,2).value,opIntegral('shifted',1,2).value,
  ];
  return {lines:[
   index===0?'t と t² の係数の内積は０ですが、積 t³ の積分は '+samples[0]+' です。':
    '選んだ区間で、直交する三枚の異なる組の内積は '+samples.join('、')+' です。',
   '多項式の内積を「区間全体での積の積分」と決めると、交点の有無や係数だけでは判断できません。この区間での三枚は移動ルジャンドル多項式です。',
  ]};
 }),
 weights:trial([
  '三点の重みを 1/3、1/3、1/3 にする',
  '重みを 9/16、6/16、1/16 にする',
  '重みを 1/16、6/16、9/16 にする',
 ],1,index=>{
  const weights=[[1/3,1/3,1/3],bezierAt(4,0.25).weights,bezierAt(4,0.75).weights][index];
  const point=weightedCurvePoint(4,weights);
  return {lines:[
   '選んだ重みを制御点に掛けて足すと '+vector(point.map(value=>Math.round(value*100)/100))+' です。',
   't=1/4 では (1−t)²、2t(1−t)、t² は 9/16、6/16、1/16。出発側の点の重みが大きく、道の点は (1,1.5) です。',
  ],plot:{height:4,point}};
 }),
 interpolate:trial([
  '最初と最後を結ぶ直線を取り、その直線の 1/4 の点を使う',
  '隣り合う二点の間の 1/4 の点を二つ作り、その二つの間でも 1/4 の点を作る',
  '隣り合う二点の中点を二つ作り、その二つの中点を使う',
 ],1,index=>{
  const ratio=index===2?0.5:0.25;
  const split=splitCurve(4,ratio);
  const point=index===0?mix([0,0],[4,0],ratio):split.point;
  return {lines:[
   index===0?'両端だけを使ったので、中央の制御点に引かれる効果がありません。':
    '隣り合う二点の間で作った点は '+vector(split.left)+'、'+vector(split.right)+' です。',
   'その方法で作る点は '+vector(point)+'。同じ比で二段階に進むド・カステリョー法は、ベルンシュタインの重みの和と同じ点を作ります。',
  ],plot:{height:4,point}};
 }),
 shape:trial([
  '中の制御点の高さを２にする。道の真ん中も必ずその制御点を通る',
  '中の制御点の高さを０にする。両端が同じ高さでも途中は上がる',
  '中の制御点の高さを４にする。道の真ん中にはその高さの半分が加わる',
 ],2,index=>{
  const height=[2,0,4][index],point=bezierAt(height,0.5).point;
  return {lines:[
   '選んだ中の制御点は (2, '+height+')。道の真ん中は '+vector(point)+' です。',
   '端では最初と最後の制御点を通ります。t=1/2 での重みは 1/4、1/2、1/4 なので、中の点の高さ４から道の高さ２が出ます。',
   '０から１の間では重みはすべて０以上で、合計は１です。道の点は三つの制御点で囲まれた範囲に入ります。',
  ],plot:{height,point}};
 }),
};

export function drawGardenBend(report,plot){
 if(!plot)return;
 const figure=document.createElement('figure');
 figure.className='quest-trial-figure';
 const caption=document.createElement('figcaption');
 caption.textContent='三つの制御点と道の形';
 const canvas=document.createElement('canvas');
 canvas.className='garden-curve-diagram';
 canvas.width=265;
 canvas.height=160;
 canvas.setAttribute('aria-hidden','true');
 const description=document.createElement('p');
 description.textContent='破線は制御点 '+curvePoints(plot.height).map(vector).join('、')+' を結びます。実線は両端を通る曲線で、選んだ計算の印は '+vector(plot.point.map(value=>Math.round(value*100)/100))+' です。';
 figure.append(caption,canvas,description);
 report.append(figure);
 const ctx=canvas.getContext('2d');
 if(!ctx)return;
 const pixels=29;
 const screen=([x,y])=>[(canvas.width-4*pixels)/2+x*pixels,canvas.height-22-y*pixels];
 const [start,control,end]=curvePoints(plot.height).map(screen);
 ctx.strokeStyle='#735b49';
 ctx.lineWidth=2;
 ctx.setLineDash([5,4]);
 ctx.beginPath();
 ctx.moveTo(...start);
 ctx.lineTo(...control);
 ctx.lineTo(...end);
 ctx.stroke();
 ctx.setLineDash([]);
 ctx.strokeStyle='#155643';
 ctx.lineWidth=3;
 ctx.beginPath();
 ctx.moveTo(...start);
 ctx.quadraticCurveTo(...control,...end);
 ctx.stroke();
 ctx.fillStyle='#735b49';
 for(const point of [start,control,end])ctx.fillRect(point[0]-3,point[1]-3,6,6);
 ctx.fillStyle='#962c13';
 ctx.beginPath();
 ctx.arc(...screen(plot.point),5,0,Math.PI*2);
 ctx.fill();
}
