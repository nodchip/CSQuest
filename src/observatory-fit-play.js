import {calibrationFit,calibrationResult} from './observatory-curve-fit.js';
import {changingConditions,measurement,playEvents} from './workshop-measurements.js';

const names=['基準の明るさ','時刻で増える分','曲がり方の分'];
const base=calibrationFit(0).coefficients;
const coefficients={whole:base,without:[5,2,0],large:[25,20,14]};
const sameSigns=measurements=>measurements.map((value,i)=>[names[i],value]);
const sumAbs=values=>values.reduce((sum,n)=>sum+Math.abs(n),0);
const rows=points=>points.join('、');
const brightnessAt=([level,slope,curve],time)=>level+slope*time+curve*(time*time-2);
const measureError=measurement('水晶の明るさを五回測りました。見立てと測った数を一組ずつ比べ、足し合わせた時に明るすぎる分と暗すぎる分が打ち消し合うか見てみよう。',
 [['shape','明るさの見立て',{with:'曲がり方を含む',without:'まっすぐ増える'}]],
 ({shape})=>{
  const result=calibrationResult(shape==='with'?base:coefficients.without);
  return [['見立てより明るかった分',rows(result.residuals)],['ずれをそのまま足す',result.residuals.reduce((a,b)=>a+b,0)],
   ['ずれの大きさを足す',sumAbs(result.residuals)],['ずれを二乗して足す',result.sse]];
 },[{shape:'with'},{shape:'without'}]);
const adjustment=measurement('基準の明るさ、時刻が進むと増える分、明るさの曲がり方を別々のつまみで調整します。三通りのつまみの組のどれなら、五回測った控えに近いでしょうか。',
 [['shape','つまみの組',{whole:'基準5、時刻2、曲がり1',without:'基準5、時刻2、曲がり0',large:'基準25、時刻20、曲がり14'}]],
 ({shape})=>{
  const result=calibrationResult(coefficients[shape]);
  return [['五回の見立て',rows(result.fitted)],['ずれを二乗して足す',result.sse]];
 },[{shape:'whole'},{shape:'without'},{shape:'large'}]);
const leftover=measurement('つまみの組を変えます。明るすぎるのと暗すぎるのが同じだけあっても、曲がり方が合うとは限りません。差の中に、どのつまみでまだ変えられる分があるか確かめよう。',
 [['shape','つまみの組',{whole:'基準5、時刻2、曲がり1',without:'基準5、時刻2、曲がり0'}]],
 ({shape})=>{
  const result=calibrationResult(coefficients[shape]);
  return [['五回のずれ',rows(result.residuals)],...sameSigns(result.innerProducts),
   ['ずれを二乗して足す',result.sse]];
 },[{shape:'whole'},{shape:'without'}]);
const charge=measurement('セナは、強く曲げた見立てには確かめ直す印を付けたいそうです。曲がりの目盛りを二乗し、その14倍を帳面の点に足す場合と、足さない場合を比べよう。',
 [['shape','曲がりの目盛り',{one:'1',half:'0.5'}],['cost','曲がりを調べ直す分',{off:'足さない',on:'足す'}]],
 ({shape,cost})=>{
  const curve=shape==='one'?1:0.5;
  const reading=calibrationResult([5,2,curve]);
  const extra=cost==='on'?14*curve**2:0;
  return [['測った値とのずれの二乗和',reading.sse],['曲がりの大きさで足した点',extra],['帳面の点',reading.sse+extra]];
 },[{shape:'one',cost:'off'},{shape:'one',cost:'on'},{shape:'half',cost:'on'}]);
const balance=measurement('測った明るさとのずれと、曲がりを大きくする分を合わせます。曲がりに加える点を0、14、28に替え、点が一番小さくなるつまみの組を求めよう。',
 [['cost','曲がりを調べ直す目盛り',{zero:'0',medium:'14',high:'28'}]],
 ({cost})=>{
  const fit=calibrationFit({zero:0,medium:14,high:28}[cost]);
  return [...sameSigns(fit.coefficients.map(value=>Number(value.toFixed(2)))),['帳面の点',Number(fit.loss.toFixed(2))]];
 },[{cost:'zero'},{cost:'medium'},{cost:'high'}]);
function curvePicture(cost){
 const fit=calibrationFit(cost);
 const observed=[4,0,3,8,10,15];
 return {caption:'白い点は測った値、黄色い線は水晶の明るさの見立て。最後の点は当てはめに使っていない。',
  render(document){
   const canvas=document.createElement('canvas');
   canvas.width=156;canvas.height=86;
   canvas.className='garden-projection-example';
   canvas.setAttribute('role','img');
   canvas.setAttribute('aria-label','見立てと観測値のグラフ');
   const drawing=canvas.getContext('2d');
   if(!drawing)return canvas;
   drawing.fillStyle='#142239';drawing.fillRect(0,0,156,86);
   drawing.strokeStyle='#ecc975';drawing.lineWidth=1.5;drawing.beginPath();
   const y=time=>75-3.5*brightnessAt(fit.coefficients,time);
   drawing.moveTo(12,y(-2));
   for(let x=13;x<=142;x++)drawing.lineTo(x,y((x-12)/26-2));
   drawing.stroke();
   drawing.fillStyle='#ffffff';
   observed.forEach((value,i)=>{drawing.beginPath();drawing.arc(12+26*i,75-3.5*value,2.5,0,Math.PI*2);drawing.fill();});
   return canvas;
  },
 };
}
const compare=measurement('五回分だけを使って見立てを作り、別に控えた六回目と比べます。曲がりを抑える点を加える場合と加えない場合に、初めの五回と、六回目でのずれを観察しよう。',
 [['cost','曲がりの条件',{zero:'曲がりを抑えない',medium:'曲がりを抑える'}]],
 ({cost})=>{
  const fit=calibrationFit(cost==='zero'?0:14);
  return [['五回分のずれの二乗和',fit.sse],['六回目の見立て',fit.prediction],
   ['六回目の測定',15],['六回目のずれの二乗',(fit.prediction-15)**2]];
 },[{cost:'zero'},{cost:'medium'}],({cost})=>curvePicture(cost==='zero'?0:14));
const sequence=playEvents([{
 prompt:'セナに見立ての作り方を渡します。曲がりの札を用意し、初めの五回に合わせてから、取り置いた六回目の明るさで確かめよう。',
 controls:{
  prepare:'時刻から曲がりの札を作る',
  fit:'五回分の記録に合わせる',
  check:'六回目の見立てを測定と比べる',
 },
 start:()=>({cards:null,fits:null,comparison:null}),
 send(state,action){
  if(action==='prepare'){
   const cards=[-2,-1,0,1,2,3].map(time=>time*time-2);
   return {cards,fits:null,comparison:null,note:'曲がりの札を作りました。六回目の札は'+cards.at(-1)+'です。'};
  }
  if(!state.cards)return {...state,note:'先に時刻から曲がりの札を作りましょう。'};
  if(action==='fit'){
   const fits=[calibrationFit(0).coefficients,calibrationFit(14).coefficients];
   return {...state,fits,comparison:null,note:'初めの五回の記録だけを使い、二通りのつまみの組を求めました。'};
  }
  if(!state.fits)return {...state,note:'六回目を比べる前に、初めの五回の記録でつまみの組を求めましょう。'};
  const comparison=state.fits.map(([a,b,c])=>a+3*b+state.cards.at(-1)*c);
  return {...state,comparison,note:'六回目は、二通りの見立てが'+comparison.join('と')+'、測定が15です。'};
 },
 read(state){
  const readings=[];
  if(state.cards)readings.push(['曲がりの札',state.cards.join('、')]);
  if(state.fits)readings.push(['五回分に合わせたつまみ',state.fits.map(values=>values.join('、')).join('／')]);
  if(state.comparison)readings.push(
   ['六回目の見立て',state.comparison.join('と')],['六回目の測定',15],
   ['六回目のずれの二乗',state.comparison.map(value=>(value-15)**2).join('と')]);
  return readings;
 },
 checks:{'六回目を別に確かめる':state=>state.comparison!==null},
}]);
const comparisons=changingConditions([measureError,adjustment,leftover,charge,balance,compare]);
const sequenceStage=comparisons.prompts.length;
const select=stage=>stage===sequenceStage?sequence:comparisons;
const localStage=stage=>stage===sequenceStage?0:stage;
export const observatoryFitPlay={
 'observatory-curve-fit':{
  prompts:[...comparisons.prompts,...sequence.prompts],
  start:stage=>select(stage).start(localStage(stage)),
  controls:stage=>select(stage).controls(localStage(stage)),
  apply:(state,action,stage)=>select(stage).apply(state,action,localStage(stage)),
  view:(state,stage)=>select(stage).view(state,localStage(stage)),
  complete:(stage,state)=>select(stage).complete(localStage(stage),state),
  pending:(stage,state)=>select(stage).pending(localStage(stage),state),
  picture:(stage,state)=>select(stage).picture(localStage(stage),state),
 },
};
