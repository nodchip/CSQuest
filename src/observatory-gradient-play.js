import {beamGradient,beamHeight,beamJacobian,beamPath,beamReadings,beamVelocity} from './observatory-beam-gradient.js';
import {changingConditions,measurement} from './workshop-measurements.js';

const base=beamHeight(1,1);
const scalar=value=>Number(value.toFixed(4));
const pair=values=>'（'+values.map(scalar).join('、')+'）';
const dot=([x,y],[u,v])=>x*u+y*v;
const unit=vector=>vector.map(value=>value/Math.hypot(...vector));
const moved=(direction,amount)=>direction.map(value=>1+amount*value);
const amount={'0.5':'半目盛り','0.125':'八分の一目盛り','0.01':'百分の一目盛り'};
const slopes=measurement('光の高さを二つのつまみで変えられます。片方を止めたまま、もう一方を半目盛りと八分の一目盛り動かし、一目盛りあたりどれだけ変わったか比べよう。',
 [['axis','動かすつまみ',{side:'横だけ',depth:'奥だけ'}],['size','動かす幅',amount]],
 ({axis,size})=>{
  const h=Number(size);
  const destination=moved(axis==='side'?[1,0]:[0,1],h);
  const result=beamHeight(...destination);
  return [['光の高さ',scalar(result)],['一目盛りあたりの増え方',scalar((result-base)/h)]];
 },[{axis:'side',size:'0.5'},{axis:'side',size:'0.125'},{axis:'depth',size:'0.5'},{axis:'depth',size:'0.125'}]);
const directions={side:[1,0],diagonal:[3,4],high:beamGradient(1,1)};
const way=measurement('今度は光が高くなる向きを探します。進む向きを変えても歩幅は同じにそろえ、横に進む時、斜めに進む時、両方のつまみの効き方に合わせる時を比べよう。',
 [['direction','進む向き',{side:'横へ',diagonal:'横3と奥4の割合',high:'横3と奥5の割合'}]],
 ({direction})=>{
  const step=unit(directions[direction]);
  const actual=beamHeight(...moved(step,0.01))-base;
  return [['一目盛り進むときの横・奥の割合',pair(step)],
   ['百分の一目盛り動かした高さの変化',scalar(actual)],['出発点での一目盛りあたりの増え方',scalar(dot(beamGradient(1,1),step))]];
 },[{direction:'side'},{direction:'diagonal'},{direction:'high'}]);
const level=measurement('高さが変わらない道を探します。横5・奥は手前へ3の割合で進むと、出発したばかりの増え方が打ち消し合います。小さく動かした時と、もう少し進んだ時の高さを比べよう。',
 [['size','動かす幅',{short:'横0.05・奥は手前へ0.03',long:'横0.5・奥は手前へ0.3'}]],
 ({size})=>{
  const step=size==='short'?0.01:0.1,along=[5,-3];
  return [['出発点での高さの変わり方',dot(beamGradient(1,1),along)],
   ['動かした後の高さ',scalar(beamHeight(...moved(along,step)))],['出発点の高さ',base]];
 },[{size:'short'},{size:'long'}]);
const path=measurement('光を曲がった溝に沿って動かすと、横と奥へ進む速さが変わります。途中の二か所で止めて、横と奥の速さと光の高さが増える速さを調べよう。',
 [['clock','溝のどこで測るか',{early:'出発から半刻',later:'出発から一刻'}]],
 ({clock})=>{
  const time=clock==='early'?0.5:1,position=beamPath(time),velocity=beamVelocity(time);
  return [['横と奥の位置',pair(position)],['横と奥へ進む速さ',pair(velocity)],
   ['位置で決まる高さの増え方',pair(beamGradient(...position))],
   ['この時刻で高さが増える速さ',scalar(dot(beamGradient(...position),velocity))]];
 },[{clock:'early'},{clock:'later'}]);
const lenses={side:[1,0],depth:[0,1],both:[1,2]};
const two=measurement('最後は一台で二種類の明るさを測ります。つまみを横だけ、奥だけ、横と奥へ一緒に動かすと、二つの読みがそれぞれどう変わるか比べよう。',
 [['direction','つまみを動かす向き',{side:'横だけ',depth:'奥だけ',both:'横へ1、奥へ2の割合'}]],
 ({direction})=>{
  const start=beamReadings(1,1),velocity=lenses[direction];
  return [['二つの最初の読み',pair(start)],['それぞれの読みの変わる速さ',pair(beamJacobian(1,1).map(row=>dot(row,velocity)))]];
 },[{direction:'side'},{direction:'depth'},{direction:'both'}]);

export const observatoryGradientPlay={
 'observatory-beam-gradient':changingConditions([slopes,way,level,path,two]),
};
