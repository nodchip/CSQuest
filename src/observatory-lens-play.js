import {lensCost,lensError,lensSteps,unevenLens} from './observatory-lens-balance.js';
import {changingConditions,measurement} from './workshop-measurements.js';

const format=value=>String(Number(value.toFixed(4)));
const marks={left:[0,0],center:[4,2],right:[8,4]};
const convex=measurement('セナは、両端の位置で同じだけ像がぼやけると言います。レンズを真ん中にも動かして、ぼやけが両端より増えるか減るか確かめよう。',
 [['mark','レンズの位置',{left:'左端（0、0）',center:'真ん中（4、2）',right:'右端（8、4）'}]],
 ({mark})=>[['ぼやけ',format(lensError(...marks[mark]))]],
 Object.keys(marks).map(mark=>({mark})));
const dips=measurement('レンズを載せる台にはくぼみが二つあります。真ん中の高さを0として、左右のくぼみのどちらが深いか見よう。',
 [['mark','試す位置',{'-1':'左の谷（−1）','0':'間の山（0）','2':'右の谷（2）'}]],
 ({mark})=>[['真ん中を基準にした高さ',format(unevenLens(Number(mark)))]],
 [{mark:-1},{mark:0},{mark:2}]);
const descent=measurement('横と奥のつまみを、像がくっきりする向きへ少しずつ動かします。刻み幅を小さくした時と、大きくした時で、三歩ぶんの経過を比べよう。',
 [['step','つまみを動かす幅',{'0.25':'小さく動かす','0.75':'大きく動かす'}]],
 ({step})=>lensSteps(Number(step),3).map(({x,y,error},i)=>[i===0?'初め':i+'歩目','横 '+format(x)+'・奥 '+format(y)+'、ぼやけ '+format(error)]),
 [{step:0.25},{step:0.75}]);

const directions={same:'横を1増やし、奥も1増やす',balance:'横を1増やし、奥を1減らす',reverse:'横を1減らし、奥を1増やす'};
const steps={same:[1,1],balance:[1,-1],reverse:[-1,1]};
const feasible=measurement('二本の腕の目盛りの合計は6に保ちます。今は横3、奥3。二つの目盛りを一つずつ動かし、決まりを守れる動かし方を探そう。',
 [['way','目盛りの動かし方',directions]],
 ({way})=>{
  const [dx,dy]=steps[way],x=3+dx,y=3+dy;
  return [['動かした位置','横 '+x+'・奥 '+y],['合計が6か',x+y===6?'6になる':'合計 '+(x+y)],
   ['腕を保つ重りの量',x+y===6?String(lensCost(x,y)):'この位置には置けない']];
 },Object.keys(steps).map(way=>({way})));

const compare=measurement('合計を6に保ったまま、二本の腕を少しずつ入れ替えてみよう。横と奥を半分ずつにした場合と、端まで寄せた場合も、重りの量を比べてね。',
 [['x','横の目盛り',{'0':'0','3':'3','4':'4','6':'6'}]],
 ({x})=>{
  x=Number(x);
  const y=6-x;
  const horizontal=2*x, vertical=4*y;
  return [['腕の位置','横 '+x+'・奥 '+y],['必要な重り',String(lensCost(x,y))],
   ['横へ少し寄せると',y===0?'これ以上は寄せられない':horizontal===vertical?'重りの増減が釣り合う':horizontal<vertical?'重りを減らす方へ動く':'重りを増やす方へ動く']];
 },[{x:0},{x:3},{x:4},{x:6}]);
const boundary=measurement('横の腕が3までしか伸びなくなりました。前に見つけた位置は使えるかな。合計を6に保ちながら、重りが少ない位置を探そう。',
 [['x','横の目盛り',{'0':'0','2':'2','3':'3','4':'4'}]],
 ({x})=>{
  x=Number(x);
  return [['腕を伸ばせるか',x<=3?'使える':'横の腕が3を越える'],
   ['必要な重り',x<=3?String(lensCost(x,6-x)):'この位置には置けない']];
 },[{x:0},{x:2},{x:3},{x:4}]);

export const observatoryLensPlay={
 'observatory-lens-balance':changingConditions([convex,dips,descent,feasible,compare,boundary]),
};
