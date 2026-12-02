import {playEvents} from './workshop-measurements.js';
import {workshopCanvasPicture} from './workshop-observation-charts-experiments.js';

const number=value=>String(Number(value.toFixed(6)));
function blend(t,left,right){
  const weight=t*t*(3-2*t);
  const a=t*left,b=(t-1)*right;
  return {weight,a,b,value:a+(b-a)*weight};
}
const positions={quarter:0.25,half:0.5,edge:1};
const samples={
  prompt:'旗の傾きは、目盛りの左右から引く糸の強さで変わります。四分の一、真ん中、右端で止めて、傾きを測ろう。',
  controls:{quarter:'左端から四分の一に止める',half:'真ん中に止める',edge:'右端に止める',sample:'旗の傾きを測る'},
  start:()=>({at:0.25,result:null}),
  send(s,a){
    if(a==='sample')return {...s,result:blend(s.at,1,-1),note:'左右の糸の引きを、いまの目盛りに合わせて混ぜた。'};
    return {at:positions[a],result:null,note:'仕掛けを別の目盛りに進めた。'};
  },
  read(s){
    const r=s.result;
    return [['左端からの目盛り',number(s.at)],['左の糸の引き',r?number(r.a):'未確認'],
      ['右の糸の引き',r?number(r.b):'未確認'],['右の引きを混ぜる割合',r?number(r.weight):'未確認'],
      ['旗の傾き',r?number(r.value):'未確認']];
  },
  checks:{'左端から四分の一の傾きを測る':s=>s.at===0.25&&s.result!==null,
    '二つの糸の真ん中で測る':s=>s.at===0.5&&s.result!==null,
    '右端まで進めて傾きを測る':s=>s.at===1&&s.result!==null},
};

function gradient(seed,at){
  const value=Math.imul(at+1,0x9e3779b1)^seed;
  return (Math.imul(value^(value>>>16),0x45d9f3b)>>>29)<4?-1:1;
}
function noise(seed,t){
  const i=Math.floor(t);
  return blend(t-i,gradient(seed,i),gradient(seed,i+1)).value;
}
function movement(seed,detail){
  return Array.from({length:13},(_,i)=>{
    const time=i/6;
    return noise(seed,time)+(detail?0.24*noise(seed+17,time*3):0);
  });
}
const layers={
  prompt:'まず大きな揺れで仕掛けを回そう。次に縁の小さな揺れも加えて比べてね。仕掛けの印をそろえて、同じ時刻で同じ揺れになるか確かめよう。',
  controls:{broad:'大きな揺れだけにする',detail:'縁の小さな揺れを重ねる',one:'麦の印に合わせる',two:'葉の印に合わせる',
    reel:'仕掛けを回して揺れを控える',repeat:'同じ印と時刻でもう一度回す'},
  start:()=>({seed:21,detail:false,result:null,repeated:false}),
  send(s,a){
    if(a==='reel')return {...s,result:movement(s.seed,s.detail),repeated:false,note:'同じ間隔で旗の傾きを控えた。'};
    if(a==='repeat'){
      if(!s.result)return {...s,note:'先に一度回して、旗の揺れを控えよう。'};
      const repeat=movement(s.seed,s.detail);
      return {...s,repeated:repeat.every((value,i)=>value===s.result[i]),note:'同じ時刻の傾きを前の控えと比べた。'};
    }
    const settings={one:{seed:21},two:{seed:29},broad:{detail:false},detail:{detail:true}};
    return {...s,...settings[a],result:null,repeated:false,note:'旗の仕掛けを付け直した。'};
  },
  read:s=>[['仕掛けの印',s.seed===21?'麦':'葉'],['縁の揺れ',s.detail?'つけた':'外した'],
    ['重ねた揺れ',s.result?s.detail?'あり':'なし':'未確認'],
    ['傾きの控え',s.result?s.result.slice(1,5).map(number).join('、'):'未確認'],
    ['同じ仕掛けで再演',s.repeated?'一致':'未確認']],
  draw:s=>s.result?workshopCanvasPicture('旗の傾きの控えを、左から時間順に描いた図。中央の水平線は傾きがないときです。',ctx=>{
    const middle=ctx.canvas.height/2;
    ctx.strokeStyle='#ab9a81';
    ctx.beginPath();
    ctx.moveTo(18,middle);
    ctx.lineTo(302,middle);
    ctx.stroke();
    ctx.strokeStyle='#285863';
    ctx.lineWidth=4;
    ctx.beginPath();
    for(const [i,value] of s.result.entries()){
      const x=18+i*(284/12),y=middle-value*105;
      if(i===0)ctx.moveTo(x,y);
      else ctx.lineTo(x,y);
    }
    ctx.stroke();
  }):undefined,
  checks:{'大きな揺れがどんな形か控える':s=>!s.detail&&s.result!==null,
    '小さな揺れを重ねた形を控える':s=>s.detail&&s.result!==null,
    '重ねた揺れを同じ仕掛けで再演する':s=>s.detail&&s.repeated},
};

const startBirds=[
  {position:[0,0],velocity:[1,0]},
  {position:[1,0],velocity:[1,0]},
  {position:[0,2],velocity:[0,1]},
];
const names=['見ていた鳥','横の鳥','上の鳥'];
const add=(a,b)=>[a[0]+b[0],a[1]+b[1]];
const subtract=(a,b)=>[a[0]-b[0],a[1]-b[1]];
const scale=(a,n)=>[a[0]*n,a[1]*n];
const length=v=>Math.hypot(...v);
const average=points=>points.length?scale(points.reduce(add,[0,0]),1/points.length):[0,0];
const pair=values=>'('+values.map(number).join(', ')+')';

function steering(birds,index){
  const bird=birds[index];
  const neighbors=birds.filter((other,i)=>i!==index&&length(subtract(bird.position,other.position))<=2.5);
  const close=neighbors.filter(other=>length(subtract(bird.position,other.position))<1.25);
  return {
    separate:average(close.map(other=>subtract(bird.position,other.position))),
    align:average(neighbors.map(other=>subtract(other.velocity,bird.velocity))),
    gather:average(neighbors.map(other=>subtract(other.position,bird.position))),
  };
}
const ruleLabels={separate:'近すぎる鳥から離れる',align:'周りの飛び方にそろえる',gather:'近くの鳥の間に寄る'};
const watching={
  prompt:'三羽を止めて、そのうち一羽の目で周りを見よう。近すぎる鳥から離れる、周りに飛び方をそろえる、近くの鳥の間に寄る。三つの動きを一つずつ試してね。進路を変える量は、横と縦の順に記します。右と上がプラスです。',
  controls:ruleLabels,
  start:()=>({rule:null,change:null}),
  send:(_,rule)=>({rule,change:steering(startBirds,0)[rule],note:ruleLabels[rule]+'ときの進路を調べた。'}),
  read:s=>[['見ていた鳥の向き','右'],['試した決め方',s.rule?ruleLabels[s.rule]:'未確認'],
    ['進路を変える量',s.change?pair(s.change):'未確認']],
  checks:{'近すぎる鳥から離れる向きを確かめる':s=>s.rule==='separate',
    '周りと飛び方をそろえる向きを確かめる':s=>s.rule==='align',
    '近くの鳥の間に寄る向きを確かめる':s=>s.rule==='gather'},
};
function flightPlan(birds,i,limited){
  const {separate,align,gather}=steering(birds,i);
  const raw=add(add(scale(separate,2),align),gather);
  const distance=length(raw);
  return {raw,change:limited&&distance>2?scale(raw,2/distance):raw};
}
const flying={
  prompt:'三つの動きを合わせよう。近すぎる鳥から離れる力は二倍です。変更の矢印が長すぎる場合は、向きを変えずに長さ2まで縮めてから三羽を一緒に飛ばそう。',
  controls:{measure:'進路を変える矢印を調べる',limit:'変えられる量を2までにする',free:'変えられる量に上限をつけない',
    fly:'今の向きから進路を変えて三羽を飛ばす',reset:'三羽を最初の場所に戻す'},
  start:()=>({birds:startBirds,limited:false,plan:null,steps:0,firstFlightLimited:false}),
  send(s,a){
    if(a==='reset')return flying.start();
    if(a==='free'||a==='limit')return {...s,limited:a==='limit',plan:null,note:'一度に変えられる量を決めた。'};
    const plan=flightPlan(s.birds,0,s.limited);
    if(a==='measure')return {...s,plan,note:'三つの動きを足して、進路を変える量を調べた。'};
    const birds=s.birds.map((bird,i)=>{
      const velocity=add(bird.velocity,flightPlan(s.birds,i,s.limited).change);
      return {position:add(bird.position,velocity),velocity};
    });
    return {...s,birds,plan,steps:s.steps+1,firstFlightLimited:s.steps===0?s.limited:s.firstFlightLimited,note:'三羽が飛ぶ前の互いの様子を見て、一緒に進んだ。'};
  },
  read:s=>[['上限',s.limited?'2':'なし'],['三つを足した矢印',s.plan?pair(s.plan.raw):'未確認'],
    ['使う矢印',s.plan?pair(s.plan.change):'未確認'],['変更後の長さ',s.plan?number(length(s.plan.change)):'未確認'],
    ...s.birds.map((bird,i)=>[names[i]+'の位置',pair(bird.position)])],
  draw:s=>workshopCanvasPicture('三羽の位置と飛ぶ向き。一羽ずつ、頭を三角の先にして描いています。',ctx=>{
    const extent=Math.max(2,...s.birds.flatMap(bird=>bird.position.map(Math.abs)));
    const zoom=64/extent;
    for(const [i,bird] of s.birds.entries()){
      const [x,y]=bird.position;
      const [vx,vy]=bird.velocity;
      ctx.save();
      ctx.translate(160+x*zoom,88-y*zoom);
      ctx.rotate(Math.atan2(-vy,vx));
      ctx.fillStyle=i===0?'#a14a24':'#245b68';
      ctx.beginPath();
      ctx.moveTo(9,0);
      ctx.lineTo(-8,-6);
      ctx.lineTo(-8,6);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
  }),
  checks:{'三つの矢印を足し、長さが2を超えると確かめる':s=>!s.limited&&s.steps===0&&s.plan!==null&&length(s.plan.change)>2,
    '上限を付け、向きを保って矢印を縮める':s=>s.limited&&s.steps===0&&s.plan!==null&&length(s.plan.change)<=2,
    '上限を付けたまま、最初の場所から三羽を飛ばす':s=>s.steps>0&&s.firstFlightLimited},
};

export const workshopFlagAndFlockExperiments={
  'workshop-make-a-flag-move-with-repeatable-and-smooth-gradient-noise':playEvents([samples,layers]),
  'workshop-guide-a-flock-with-three-local-steering-rules':playEvents([watching,flying]),
};
