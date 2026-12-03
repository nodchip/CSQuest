import {changingConditions,measurement} from './workshop-measurements.js';
import {workshopCanvasPicture as picture} from './workshop-observation-charts-experiments.js';

function cart(ctx,x,y,width=30,height=22){
  ctx.fillStyle='#966b46';
  ctx.fillRect(x,y,width,height);
  ctx.fillStyle='#29493e';
  for(const wheel of [x+7,x+width-7]){
    ctx.beginPath();
    ctx.arc(wheel,y+height,4,0,Math.PI*2);
    ctx.fill();
  }
}

const widthFields=[['width','門の幅',{34:'34 cmの門',36:'36 cmの門',40:'40 cmの門'}]];
const halfGap=row=>(Number(row.width)-28)/2;
const clearance=measurement('荷車の幅は28 cm。門の真ん中を通るとき、両側にそれぞれ4 cm空けたいそうです。三つの門に車を置き、どこなら余裕が足りるか確かめよう。',
  widthFields,
  row=>[['荷車の片側の余裕',halfGap(row)+' cm'],['門','左右の余裕が'+(halfGap(row)<4?'足りない':'足りる')]],
  [{width:34},{width:36},{width:40}],
  row=>picture('門の中に置いた荷車と左右のすき間',ctx=>{
    const opening=4*Number(row.width);
    const left=160-opening/2,right=160+opening/2;
    ctx.fillStyle='#d3ddcd';
    ctx.fillRect(left,25,opening,105);
    ctx.fillStyle='#8f8171';
    ctx.fillRect(left-10,20,10,110);
    ctx.fillRect(right,20,10,110);
    cart(ctx,104,45,112,56);
    ctx.fillStyle='#29493e';
    ctx.fillText('片側 '+halfGap(row)+' cm',125,150);
  }));
const rounds=measurement('床の印を読むのに6ミリ秒かかります。道順を決めるまで20ミリ秒以内に収め、灯り石の力を2目盛り残しましょう。調べる道を増やしたときと、灯りが弱いときを試してね。',
  [['plan','道の調べ方',{short:'目の前の道を調べる',wide:'遠くの分かれ道まで調べる'}],
    ['reply','札の返事',{regular:'すぐ届く',late:'7ミリ秒遅れる'}],
    ['charge','灯り石の力',{full:'6目盛り',low:'3目盛り'}]],
  row=>{
    const time=6+(row.plan==='short'?8:18)+(row.reply==='late'?7:0);
    const remaining=(row.charge==='full'?6:3)-(row.plan==='short'?2:4);
    const reasons=[...(time>20?['返事が間に合わない']:[]),...(remaining<2?['灯り石に力が残らない']:[])];
    return [['印を読んでから道が決まるまで',time+'ミリ秒'],
      ['道を調べたあとに残る力',remaining<0?'使う力が足りない':remaining+'目盛り'],
      ['荷車',reasons.length?'止まる。'+reasons.join('、'):'次の印まで進める']];
  },
  [{plan:'short',reply:'regular',charge:'full'},{plan:'wide',reply:'regular',charge:'full'},
    {plan:'short',reply:'late',charge:'full'},{plan:'short',reply:'regular',charge:'low'}]);
const budget=changingConditions([clearance,rounds]);

const sources={table:{distance:.7,unit:'m'},track:{distance:70,unit:'cm'}};
const ports=[['source','読むしるし',{table:'机の見本',track:'粉ひき場の測り札'}],
  ['convert','荷車に渡す前に',{raw:'書かれた数をそのまま渡す',meters:'メートルにそろえる'}]];
function transmitted(row){
  const {distance,unit}=sources[row.source];
  return row.convert==='meters'&&unit==='cm'?distance/100:distance;
}
const joins=measurement('道の先に障害物があります。机の見本は0.7 m、粉ひき場の測り札は70 cmと知らせます。荷車は、1 m以内に障害物があれば進みません。数をそのまま渡す場合と、メートルにそろえる場合を試そう。',
  ports,
  row=>[['元のしるし',sources[row.source].distance+' '+sources[row.source].unit],
    ['荷車が読み取った距離',transmitted(row)+' m'],['荷車の指示',transmitted(row)<=1?'待つ':'進む']],
  [{source:'table',convert:'meters'},{source:'track',convert:'raw'},{source:'track',convert:'meters'}],
  row=>picture('測り札から読んだ距離と道の障害物',ctx=>{
    ctx.fillStyle='#d6e0ce';
    ctx.fillRect(25,44,270,77);
    cart(ctx,46,66);
    ctx.fillStyle='#b47051';
    ctx.fillRect(145,52,18,60);
    ctx.fillStyle='#29493e';
    ctx.fillText('障害物',130,38);
    ctx.fillText('荷車の読み '+transmitted(row)+' m',97,149);
    if(transmitted(row)>1){
      ctx.beginPath();
      ctx.moveTo(82,85);
      ctx.lineTo(127,85);
      ctx.lineTo(121,78);
      ctx.stroke();
    }
  }));
const travel=measurement('障害物から離れた広場で、決めた距離だけ進む札を渡します。合図が遅れて届くとき、床の抵抗で進みが悪いとき、それぞれ実際に進んだ距離を測ろう。',
  [['route','試す場所',{table:'机の見本',track:'粉ひき場の道'}],['signal','合図',{now:'すぐ届く',late:'0.4秒遅れる'}],
    ['ground','床',{smooth:'なめらかな道',rough:'車輪が進みにくい道'}]],
  row=>{
    const delay=row.signal==='late'?.4:0;
    const speed=row.route==='track'&&row.ground==='rough'?.6:1;
    const move=(1-delay)*speed;
    return [['札で頼んだ距離','1 m'],['1秒後に測った距離',Number(move.toFixed(2))+' m'],
      ['目標との差',Number((1-move).toFixed(2))+' m']];
  },
  [{route:'table',signal:'now',ground:'smooth'},{route:'track',signal:'late',ground:'smooth'},
    {route:'track',signal:'now',ground:'rough'},{route:'track',signal:'late',ground:'rough'}]);
const connection=changingConditions([joins,travel]);

const loads=['mass','車と荷を合わせた重さ',{2:'2 kg',3:'3 kg'}];
const grounds=['floor','床の抵抗',{0:'抵抗のない見本',2:'逆向きに2 Nかかる床'}];
const timing=['delay','綱が引っ張り始めるまで',{0:'すぐ',0.5:'0.5秒待つ'}];
function motion(row){
  const time=1-Number(row.delay??0);
  const force=6-Number(row.floor??0);
  const acceleration=force/Number(row.mass);
  return {force,acceleration,velocity:acceleration*time,distance:acceleration*time*time/2};
}
const digits=value=>Number(value.toFixed(2));
const pull=measurement('車を止めてから、綱でまっすぐに引きます。床の抵抗がない見本では、綱はずっと同じ6 Nで引きます。車と荷の重さを変え、1秒でどれだけ速度と位置が変わるか測ろう。',
  [loads],
  row=>{
    const {acceleration,velocity,distance}=motion(row);
    return [['速度の増え方',digits(acceleration)+' m/s²'],['1秒後の速度',digits(velocity)+' m/s'],['進んだ距離',digits(distance)+' m']];
  },[{mass:2},{mass:3}],
  row=>picture('綱で1秒引いたあとの荷車の位置',ctx=>{
    ctx.fillStyle='#dce4d1';
    ctx.fillRect(24,54,272,56);
    ctx.strokeStyle='#41584d';
    ctx.beginPath();
    ctx.moveTo(45,42);
    ctx.lineTo(45,124);
    ctx.stroke();
    const {distance}=motion(row);
    cart(ctx,45+distance*100,65);
    ctx.fillStyle='#29493e';
    ctx.fillText('出発',36,143);
    ctx.fillText(digits(distance)+' m 進んだ',151,143);
  }));
const resistance=measurement('同じ荷を載せていても、床が車輪を押し返したり、綱を引くのが遅れたりすると、進んだ距離が変わります。それぞれを試して、1秒後の速さと距離を比べてね。',
  [loads,grounds,timing],
  row=>{
    const {force,velocity,distance}=motion(row);
    return [['前向きに働く力',force+' N'],['1秒後の速度',digits(velocity)+' m/s'],['進んだ距離',digits(distance)+' m']];
  },[{mass:2,floor:0,delay:0},{mass:2,floor:2,delay:0},{mass:2,floor:0,delay:0.5}]);
const dynamics=changingConditions([pull,resistance]);

export const workshopCartBudgetExperiments={
  'workshop-choose-a-robot-plan-within-tick-budget-clearance-and-battery-limits':budget,
  'workshop-connect-the-same-cart-planner-to-a-simulator-and-an-instrumented-model':connection,
  'workshop-compare-how-the-same-force-accelerates-two-different-model-cart-loads':dynamics,
};
