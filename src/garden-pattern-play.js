import {compressImageSamples,mosaicApproximation} from './garden-compress-patterns.js';
import {changingConditions,measurement} from './workshop-measurements.js';

const mosaic=mosaicApproximation([0,1]).matrix;
const beams=mosaic[0].map((_,i)=>mosaic.map(row=>row[i]));
const dot=(a,b)=>a.reduce((sum,value,i)=>sum+value*b[i],0);
const length=row=>Math.sqrt(dot(row,row));
const round=value=>Number(value.toFixed(2));
const room=['上の段','真ん中の段','下の段'];
const row=(values)=>values.map((value,i)=>room[i]+' '+round(value)).join('、');

const stretch=measurement('庭の鏡には左右に一つずつつまみがあります。片方だけ同じ目盛りだけ動かし、三つの段の濃さが一度にどれだけ変わるか比べよう。',
 [['knob','動かすつまみ',{left:'左だけ',right:'右だけ'}]],
 ({knob})=>{
  const beam=beams[knob==='left'?0:1];
  return [['三つの段の濃さの変化',row(beam)],['まとめた変化の大きさ',round(length(beam))]];
 },[{knob:'left'},{knob:'right'}]);
const directions=measurement('二つのつまみを動かした絵を、それぞれ同じ大きさの見本にしたいの。写しただけの絵と、全体の変化が一目盛りになるまで調整した絵を比べよう。',
 [['knob','動かすつまみ',{left:'左だけ',right:'右だけ'}],
  ['scale','写したあと',{no:'調整しない',yes:'変化を一目盛りにそろえる'}]],
 ({knob,scale})=>{
  const beam=beams[knob==='left'?0:1];
  const factor=scale==='no'?1:length(beam);
  const result=beam.map(value=>value/factor);
  return [['三つの段の濃さの変化',row(result)],['まとめた変化の大きさ',round(length(result))]];
 },[{knob:'left',scale:'no'},{knob:'left',scale:'yes'},{knob:'right',scale:'yes'}]);
const preserve=measurement('持っていける控えはつまみ一つ分だけです。左だけ、右だけ、二つとも残す場合に、元の絵の濃さからどれだけずれるかを測ろう。',
 [['keep','控えに残すつまみ',{left:'左だけ',right:'右だけ',all:'二つとも'}]],
 ({keep})=>{
  const parts={left:[0],right:[1],all:[0,1]}[keep];
  const {error}=mosaicApproximation(parts);
  return [['残す控え',parts.length+'枚'],['元の濃さとの違い',error],
   ['一枚に収まるか',parts.length===1?'収まる':'二枚要る']];
 },[{keep:'left'},{keep:'right'},{keep:'all'}]);
const tests=[[-3,10],[0,10],[3,10]];
const center=measurement('三つの鉢の濃さを二か所で測りました。下の札はどの鉢も10でした。共通する濃さも残した場合と、どの鉢にもある分を先に引いた場合で、どちらの札が変わるか見よう。',
 [['base','共通する濃さ',{keep:'そのまま数える',remove:'どの鉢にもある分を引く'}]],
 ({base})=>{
  const mean=tests[0].map((_,i)=>tests.reduce((sum,row)=>sum+row[i],0)/tests.length);
  const reduced=tests.map(pair=>pair.map((value,i)=>base==='remove'?value-mean[i]:value));
  const squares=mean.map((_,i)=>reduced.reduce((sum,pair)=>sum+pair[i]**2,0));
  return [['上の札の数',reduced.map(pair=>pair[0]).join('、')],['下の札の数',reduced.map(pair=>pair[1]).join('、')],
   ['大きさを二乗して足した値','上'+squares[0]+'、下'+squares[1]],
   ...(base==='remove'?[['一鉢あたりの変化の大きさ','上'+squares[0]/tests.length+'、下'+squares[1]/tests.length]]:[])];
 },[{base:'keep'},{base:'remove'}]);
const line=measurement('どの鉢にもあった濃さを引きました。残った違いを、横・縦・斜めのうち一本の線に移して保ちます。線へ移す時に、どれだけ場所がずれるか比べよう。',
 [['direction','残す線',{across:'横',diagonal:'斜め',up:'縦'}]],
 ({direction})=>{
  const axis={across:[1,0],diagonal:[Math.SQRT1_2,Math.SQRT1_2],up:[0,1]}[direction];
  const points=tests.map(([x,y])=>[x,y-10]);
  const mapped=points.map(value=>dot(value,axis));
  const error=points.reduce((sum,value,i)=>sum+dot(value,value)-mapped[i]**2,0);
  const restored=mapped.map(amount=>axis.map((value,i)=>round(amount*value+(i===1?10:0))));
  return [['一本の札に残る数',mapped.map(round).join('、')],['ずれを二乗して足した値',round(error)],
   ['二つの数に戻した控え',restored.map(pair=>pair.join('・')).join(' ／ ')]];
 },[{direction:'across'},{direction:'diagonal'},{direction:'up'}]);
const original=compressImageSamples(3).restored[0];
function samplePicture(restored){
 const width=104,height=48;
 const pixels=new Uint8ClampedArray(width*height*4);
 for(let y=0;y<height;y++){
  for(let x=0;x<width;x++){
   const offset=(y*width+x)*4,inside=x<48||x>=56;
   const column=Math.floor((x<48?x:x-56)/24);
   const row=Math.floor(y/8);
   const design=x<48?original:restored;
   const strength=inside?Math.round(12*design[row*2+column]):20;
   pixels.set([strength*.65,strength,strength*.8,255],offset);
  }
 }
 return {width,height,pixels,caption:'左は元の絵。右は選んだ枚数の控えから戻した絵。'};
}
const cards=measurement('八枚の絵には一枚ずつ12マスあります。濃さの変わり方を一つ、二つ、三つと控えに残し、戻した絵のずれを調べよう。ずれを1以下にしながら、控えの数を減らしたいの。',
 [['keep','残す控え',{one:'一枚分',two:'二枚分',three:'三枚分'}]],
 ({keep})=>{
  const count={one:1,two:2,three:3}[keep],result=compressImageSamples(count);
  return [['一枚の絵の控え',count+'枚'],['戻した絵のずれ',result.errors[0]],
   ['ずれを1以下にできたか',result.errors.every(error=>error<=1)?'できた':'まだ大きい']];
 },[{keep:'one'},{keep:'two'},{keep:'three'}],({keep})=>samplePicture(compressImageSamples({one:1,two:2,three:3}[keep]).restored[0]));
export const gardenPatternPlay={
 'garden-compress-patterns':changingConditions([stretch,directions,preserve,center,line,cards]),
};
