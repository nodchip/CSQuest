import {projectionTrial,removeProjection} from './garden-projected-light.js';
import {changingConditions,measurement} from './workshop-measurements.js';

const first=[1,1,0],second=[1,0,1],main=[first,second];
const dot=(a,b)=>a.reduce((sum,value,index)=>sum+value*b[index],0);
const swatches=['赤','緑','青'];
const meters=(label,row)=>[label,swatches.map((color,i)=>color+row[i]).join('・')];
const rates={whole:1,half:0.5,none:0};
const clean=measurement('赤・緑・青の明るさを別々に動かせる台です。最初の灯を一つ足すと赤と緑が1目盛りずつ上がり、次の灯は赤と青を上げます。最初の灯を減らす向きにもつまみを回せます。次の灯から最初の灯と重なる分だけを減らそう。',
 [['pull','最初の灯を引く量',{whole:'1本分',half:'半分',none:'引かない'}]],
 ({pull})=>{
  const remaining=second.map((value,index)=>value-first[index]*rates[pull]);
  return [meters('調整した灯',remaining),['最初の灯と同じ向きの残り',dot(first,remaining)],
   ['二つの灯で別々に調整できるか',dot(first,remaining)===0?'できる':'片方を動かすともう片方の向きにも混ざる']];
 },[{pull:'whole'},{pull:'half'},{pull:'none'}]);
const copies=measurement('次の灯を、最初の灯を2本並べたものに替えてみます。最初の灯で作れる色を取り除くと、新しく動かせる向きは残るでしょうか。赤と青が変わる灯の場合も試そう。',
 [['sample','次の灯',{duplicate:'最初の灯を2本並べる',different:'赤と青が1ずつ変わる灯'}]],
 ({sample})=>{
  const copy=sample==='duplicate'?first.map(n=>n*2):second;
  const {factor,remainder}=removeProjection(copy,first);
  return [['引いた最初の灯',factor+'本分'],meters('調整した灯',remainder),
   ['新しい向き',remainder.some(Boolean)?'残った':'残らなかった']];
 },[{sample:'duplicate'},{sample:'different'}]);
const ghost=removeProjection(second,first).remainder.map(n=>n*2);
const colorMix=measurement('見本は赤4・緑1・青0です。互いに混ざらない向きに整えた二つの灯を使い、一つだけ使う時と二つを調整する時に、見本との差を比べよう。',
 [['first','最初の灯',{calm:'2.5本分',bright:'5本分'}],['second','調整した灯',{none:'消す',calm:'0.5本分',bright:'3本分'}]],
 ({first,second})=>{
  const levels=[{calm:2.5,bright:5}[first],{none:0,calm:0.5,bright:3}[second]];
  const result=projectionTrial([main[0],ghost],levels);
  return [meters('できた色',result.point),meters('見本との差',result.residual),
   ['差をそれぞれ二乗して足した値',result.error]];
 },[{first:'calm',second:'none'},{first:'calm',second:'calm'},{first:'bright',second:'bright'}]);
const residual=measurement('二本の灯を使ったあとに見本との差が残ります。その差がそれぞれの灯と同じ向きに残るか調べよう。灯を2本分と1本分で使う場合と、1本分ずつ使う場合を比べます。',
 [['levels','最初と次の灯',{best:'2本分と1本分',under:'どちらも1本分'}]],
 ({levels})=>{
  const result=projectionTrial(main,levels==='best'?[2,1]:[1,1]);
  return [meters('できた色',result.point),meters('見本との差',result.residual),
   ['差を二つの灯でまた動かせるか',result.dots.some(Boolean)?'まだそれぞれの向きに残る':'どちらの向きにも残らない']];
 },[{levels:'best'},{levels:'under'}]);
const account=measurement('調整前の二本は、どちらも赤を動かします。一つずつ見本に合わせてから足したときと、二つの灯を一緒に合わせ直したときに、赤と緑がどう変わるか試そう。',
 [['levels','二本の灯',{separate:'別々に調べた2.5本分と2本分',joint:'二本を合わせて2本分と1本分'}]],
 ({levels})=>{
  const result=projectionTrial(main,levels==='joint'?[2,1]:[2.5,2]);
  return [meters('できた色',result.point),
   ['二つの灯の向きに残った差',result.dots.join('と')],
   ['二本の調整でまだ近づけるか',result.dots.some(Boolean)?'戻して調整できる':'これ以上は近づかない']];
 },[{levels:'separate'},{levels:'joint'}]);
const error=measurement('見本に近い色は、赤と緑と青それぞれの差を二乗してから足した値で比べます。三つの差をただ足した値が小さくても、一つずつの違いが小さいとは限らないよ。三通りを試そう。',
 [['levels','二本の灯',{best:'2本分と1本分',less:'1.5本分と1本分',separate:'2.5本分と2本分'}]],
 ({levels})=>{
  const factors={best:[2,1],less:[1.5,1],separate:[2.5,2]}[levels];
  const result=projectionTrial(main,factors);
  return [meters('見本との差',result.residual),['差を足した値',result.residual.reduce((sum,value)=>sum+value,0)],
   ['差を二乗して足した値',result.error]];
 },[{levels:'best'},{levels:'less'},{levels:'separate'}]);
export const gardenProjectionPlay={
 'garden-projected-light':changingConditions([clean,copies,colorMix,residual,account,error]),
};
