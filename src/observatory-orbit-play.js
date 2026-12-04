import {drawOrbitLight,orbitPoint,pathPlot,polarLightPoint,rollingLightPoint} from './observatory-orbit-lights.js';
import {changingConditions,measurement} from './workshop-measurements.js';

const quarter=Math.PI/2,turn=4*quarter;
const format=value=>Number(value.toFixed(3));
const pair=values=>'（'+values.map(format).join('、')+'）';
const chart=plot=>({
 caption:plot.caption,
 render(document){
  const box=document.createElement('div');
  drawOrbitLight(box,plot);
  box.querySelector('figcaption')?.remove();
  return box;
 },
});
const gears={normal:1,reverse:-1,fast:2};
const ellipse=measurement('観測所の横長の輪に灯りを付けました。取り付け方はそのままに、回す向きと速さを替えます。出発した向きと、一周にかかる時間を確かめよう。',
 [['gear','輪の回し方',{normal:'ふつう',reverse:'逆回し',fast:'ふつうの二倍の速さ'}]],
 ({gear})=>{
  const speed=gears[gear];
  return [['輪の端から端まで','横6、縦4'],['短い時間のあとに灯りが進んだ場所',pair(orbitPoint(speed*quarter/2))],
   ['一周にかかる時間',format(turn/Math.abs(speed))]];
 },[{gear:'normal'},{gear:'reverse'},{gear:'fast'}],({gear})=>{
  const speed=gears[gear];
  return chart(pathPlot(t=>orbitPoint(speed*t),'青い三つの印は、出発から同じ間隔で記した灯りの位置。',
   {max:turn/Math.abs(speed),marks:[0,quarter/2,quarter].map(t=>orbitPoint(speed*t))}));
 });
const stops={'0':0,half:Math.PI,full:turn};
const rolling=measurement('次は、地面を転がる車輪のふちに灯りを付けます。出発、半周、一周の三か所で止め、灯りが地面に触れる場所といちばん高くなる場所を確かめよう。',
 [['stop','車輪を止める所',{'0':'出発する所',half:'半周',full:'一周'}]],
 ({stop})=>[['灯りの位置',pair(rollingLightPoint(stops[stop]))],['車輪の真ん中が進んだ距離',format(stops[stop])]],
 [{stop:'0'},{stop:'half'},{stop:'full'}],({stop})=>chart(pathPlot(rollingLightPoint,
  '灯りの通り道。青い印が車輪を止めた時の灯り。',{x0:0,x1:7,y0:-1,y1:6,marks:[rollingLightPoint(stops[stop])]})));
const offsets=measurement('台の針を上や下に向けて、針に沿って灯りを動かします。「手前へ」の札を付けると、向けた先と反対へ2目盛り進みます。同じ位置に灯りを置ける二通りを探そう。',
 [['arrow','針を向ける先',{up:'真上',down:'真下'}],
  ['side','進み方',{along:'針の先へ2目盛り',against:'針の手前へ2目盛り'}]],
 ({arrow,side})=>[['灯りの位置',pair(polarLightPoint(side==='along'?2:-2,arrow==='up'?quarter:3*quarter))]],
 [{arrow:'up',side:'along'},{arrow:'up',side:'against'},{arrow:'down',side:'along'}]);
const spiralModes={steady:()=>2,spread:angle=>angle};
const spiral=measurement('灯りを回しながら、台の真ん中からの距離を変えられます。2目盛りのまま回す時と、回すほど外へ開く時を試し、同じ向きになった一周後の位置を比べよう。',
 [['method','灯りを離す方法',{steady:'真ん中から2目盛りのまま',spread:'回した角度と同じ数だけ広げる'}]],
 ({method})=>{
  const radius=spiralModes[method];
  return [['出発の位置',pair(polarLightPoint(radius(0),0))],
   ['四分の一周の位置',pair(polarLightPoint(radius(quarter),quarter))],
   ['一周後の位置',pair(polarLightPoint(radius(turn),turn))]];
 },[{method:'steady'},{method:'spread'}],({method})=>{
  const point=angle=>polarLightPoint(spiralModes[method](angle),angle);
  return chart(pathPlot(point,'真ん中の周りを回る灯りの道。青い印は出発と一周後の位置。',
   {x0:-7,x1:7,y0:-7,y1:7,marks:[point(0),point(turn)]}));
 });
const ringPoint=angle=>polarLightPoint(2*Math.sin(angle),angle);
const shifted=measurement('針が水平のときは灯りを支点に置きます。針を回すほど灯りを離し、真上で2目盛りまで離したら、また支点へ戻します。灯りが描いた輪は、どこを囲むでしょう？',
 [['view','針の向け方',{right:'右斜め上',top:'真上',left:'左斜め上',rest:'水平'}]],
 ({view})=>{
  const angle={right:quarter/2,top:quarter,left:3*quarter/2,rest:Math.PI}[view];
  const [x,y]=ringPoint(angle);
  return [['灯りの位置',pair([x,y])],['支点との距離',format(Math.hypot(x,y))],
   ['真上の1目盛り目との距離',format(Math.hypot(x,y-1))]];
 },[{view:'right'},{view:'top'},{view:'left'},{view:'rest'}],({view})=>{
  const angle={right:quarter/2,top:quarter,left:3*quarter/2,rest:Math.PI}[view];
  return chart(pathPlot(ringPoint,'支点を通る灯りの輪。青い印は選んだ針の向きで見える灯り。',
   {x0:-2,x1:2,y0:-1,y1:3,max:Math.PI,marks:[ringPoint(angle)]}));
 });

export const observatoryOrbitPlay={
 'observatory-orbit-lights':changingConditions([ellipse,rolling,offsets,spiral,shifted]),
};
