import {evaluateIrisCurve,irisCurveSizes} from './iris-curve.js';
import {fitLampLine} from './observatory-lamp-regression.js';

const modelNames={constant:'一定の値',line:'直線',nearest:'１近傍'};
const mean=values=>values.reduce((sum,value)=>sum+value,0)/values.length;
const points=offset=>[0,1,2,3].map(x=>({x,y:2*x+(x===1?offset:0)}));
const modelsFor=rows=>{
 const constant=mean(rows.map(row=>row.y)),line=fitLampLine(rows);
 return {
  constant:()=>constant,
  line:x=>line.slope*x+line.intercept,
  nearest:x=>rows.reduce((closest,row)=>Math.abs(row.x-x)<Math.abs(closest.x-x)?row:closest).y,
 };
};
const mse=(rows,predict)=>mean(rows.map(({x,y})=>(predict(x)-y)**2));

export const curveFitCards=[
 'どこでも同じ値しか返せないと、時間による変化を表しにくい',
 '一番近い１件を使う方法が訓練に全部当たれば、別の観測にも必ず当たる',
 '訓練の誤差と、別に作った記録での誤差を比べると、当てはまりすぎを見つけられる',
 '違う時刻で別々の値を返せる方法は、一定の値や直線より細かく変化できる',
];
export const curveBiasCards=[
 'バイアスは、訓練をやり直したときの予測の平均が、本来の値からどれだけずれるかを表す',
 '分散は、訓練に使う記録が変わったとき、同じ入力への予測がどれほどばらつくかを表す',
 '試しに加えた測定の雑音は、学習に成功すれば予測して消せる',
 '同じ入力での平均二乗誤差には、バイアスの二乗・予測の分散・測定の雑音が関わる',
];
export const curveSamplesCards=[
 '訓練と検証の両方の成績を、訓練の件数ごとに比べる',
 '１近傍の訓練が毎回100％なので、検証の成績は比べなくてよい',
 '同じ件数でも、訓練に選ぶ記録が違えば検証の成績は変わりうる',
 '新しい手本を増やすと、検証での正解率が上がることも、変わらないこともある',
];
export const curveManageCards=[
 '過学習が疑わしいときは、より単純な規則や、複雑さを抑える方法を検証用の記録で試す',
 '代表的な訓練例を増やし、学習曲線と訓練・検証の差をもう一度見る',
 '検証用の結果が悪ければ、テスト用の正解を見てから修正し、同じテストの成績を最終結果にする',
 '訓練と検証の両方で誤差が大きいなら、特徴や表現の制約も見直す',
];

export function comparisonForCurve(){
 const noisy=points(1),clean=points(0);
 return Object.entries(modelsFor(noisy)).map(([key,predict])=>({key,train:mse(noisy,predict),validation:mse(clean,predict)}));
}

export function explainCurveError(){
 const fits=[modelsFor(points(-1)),modelsFor(points(1))],noiseValues=[-0.5,0.5],trueValue=2;
 return Object.keys(modelNames).map(key=>{
  const outputs=fits.map(models=>models[key](1)),average=mean(outputs);
  const biasSquared=(average-trueValue)**2,variance=mean(outputs.map(value=>(value-average)**2));
  const measurementVariance=mean(noiseValues.map(value=>value**2));
  const expected=mean(outputs.flatMap(p=>noiseValues.map(noise=>(p-(trueValue+noise))**2)));
  return {key,outputs,biasSquared,variance,measurementVariance,expected};
 });
}

export function curveSampleSeries(method,order='front'){
 return irisCurveSizes.map(n=>{
  const row=evaluateIrisCurve(order,method,n);
  return {n,training:row.trainCorrect/row.train.length,validation:row.validationCorrect/row.validation.length};
 });
}

const exact=(choice,expected)=>choice.length===expected.length&&expected.every(i=>choice.includes(i));
const shown=value=>Number(value.toFixed(3));
const percent=value=>Math.round(100*value)+'％';

export function runCurveFit(choice){
 return {ok:exact(choice,[0,2,3]),lines:[
  '時間０・１・２・３の観測は 0・3・4・6。別の測定では 0・2・4・6 でした。',
  ...comparisonForCurve().map(row=>modelNames[row.key]+'。訓練の平均二乗誤差 '+shown(row.train)+'、別の測定で '+shown(row.validation)+'。'),
  '１近傍は、訓練に使った時刻ではその値をそのまま使えます。別の測定では、訓練での最小誤差の順と変わります。',
 ]};
}

export function runCurveBias(choice){
 return {ok:exact(choice,[0,1,3]),lines:[
  '時刻１で本来の値は２。この例では、訓練の時刻１の観測だけが１または３になり、どちらも同じ割合で起きます。',
  ...explainCurveError().map(row=>modelNames[row.key]+'。二つの訓練からの予測は '+row.outputs.map(shown).join('・')+
   '。バイアスの二乗 '+shown(row.biasSquared)+'、分散 '+shown(row.variance)+'、新しい測定との平均二乗誤差 '+shown(row.expected)+'。'),
  '新しい測定の雑音を ±0.5 とすると、雑音の分散は0.25。新しい測定との平均二乗誤差は、バイアスの二乗・分散・0.25の和です。',
 ]};
}

export function runCurveSamples(choice){
 const plot=curveSampleSeries('nearest');
 const other=curveSampleSeries('threshold');
 const back=curveSampleSeries('nearest','back').find(row=>row.n===8);
 return {ok:exact(choice,[0,2,3]),plot,lines:[
  ...plot.map((row,index)=>row.n+' 件。１近傍は訓練 '+percent(row.training)+'、検証 '+percent(row.validation)+
   '。長さの境界は訓練 '+percent(other[index].training)+'、検証 '+percent(other[index].validation)+'。'),
  '８件を別の順で選ぶと、１近傍の検証は '+percent(plot[1].validation)+' から '+percent(back.validation)+' に変わりました。',
 ]};
}

export function runCurveManage(choice){
 return {ok:exact(choice,[0,1,3]),lines:[
  '訓練に強く合っても検証で外れるときは、より単純な方法や、複雑さの抑え方、訓練例の増やし方を試せます。',
  'どちらでも外れるときは、特徴が十分か、表せる規則が狭すぎないかを調べます。',
  '検証で方法を選び直している間は、テストの記録を取り置きます。',
 ]};
}

export function drawLearningCurve(report,plot){
 const document=report.ownerDocument;
 const figure=document.createElement('figure'),canvas=document.createElement('canvas'),caption=document.createElement('figcaption');
 const width=Math.min(480,Math.max(150,report.clientWidth-18)),height=164;
 canvas.width=width;
 canvas.height=height;
 canvas.setAttribute('aria-hidden','true');
 const ctx=canvas.getContext('2d');
 if(!ctx)return;
 const left=34,right=width-18,top=12,bottom=height-28;
 const x=amount=>left+(right-left)*amount/60,y=accuracy=>bottom-(bottom-top)*accuracy;
 ctx.fillStyle='#fbfbff';
 ctx.fillRect(0,0,width,height);
 ctx.font='11px system-ui, sans-serif';
 ctx.fillStyle='#26354c';
 ctx.strokeStyle='#c0ccd9';
 for(const value of [0,0.5,1]){
  ctx.fillText(String(value*100),6,y(value)+4);
  ctx.beginPath();ctx.moveTo(left,y(value));ctx.lineTo(right,y(value));ctx.stroke();
 }
 for(const value of [0,20,40,60])ctx.fillText(String(value),x(value)-4,bottom+17);
 for(const [key,color,dash] of [['training','#24598c',[]],['validation','#8e3f25',[6,4]]]){
  ctx.strokeStyle=color;ctx.fillStyle=color;ctx.lineWidth=2;ctx.setLineDash(dash);
  ctx.beginPath();
  for(const [index,row] of plot.entries()){
   const draw=index===0?'moveTo':'lineTo';
   ctx[draw](x(row.n),y(row[key]));
  }
  ctx.stroke();
  for(const row of plot){
   ctx.beginPath();ctx.arc(x(row.n),y(row[key]),2.5,0,2*Math.PI);ctx.fill();
  }
 }
 figure.className='learning-curve-figure';
 caption.textContent='１近傍の学習曲線。横軸は訓練の件数、縦軸は正解率（％）。実線は訓練、破線は検証。';
 figure.append(canvas,caption);
 report.querySelector('ol').before(figure);
}
