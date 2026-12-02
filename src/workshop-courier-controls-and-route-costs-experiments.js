import {changingConditions,measurement} from './workshop-measurements.js';
import {workshopCanvasPicture as picture} from './workshop-observation-charts-experiments.js';

const distances={clear:4,box:1,fog:null};
const conditions=['scene','人形の前',{clear:'見通しのよい道',box:'近くに置いた箱',fog:'霧で距離が読めない'}];
const controls=['link','車輪につなぐ先',{rule:'距離を読む決まりを通す',direct:'進む合図を直接つなぐ'}];
function connect(scene,link){
  const distance=distances[scene];
  const moving=link==='direct'||(distance!==null&&distance>1);
  return {distance,moving};
}
const connectParts=measurement('運び人形に、前までの距離を測る部品と車輪があります。距離を読んでから車輪に合図する場合と、進む合図を車輪へ直接送る場合を試します。霧のときも見てね。',
  [conditions,controls],
  ({scene,link})=>{
    const {distance,moving}=connect(scene,link);
    return [['前の距離',distance===null?'分からない':distance+'目盛り'],['車輪',moving?'進む':'止まる'],
      ['前にある箱',scene==='box'&&moving?'箱の前で止まれなかった':'箱には当たっていない']];
  },
  [{scene:'clear',link:'rule'},{scene:'box',link:'rule'},{scene:'box',link:'direct'},{scene:'fog',link:'rule'}],
  ({scene,link})=>picture('人形の車輪に届いた合図',ctx=>{
    const {moving}=connect(scene,link);
    ctx.fillStyle='#c9b99e';ctx.fillRect(27,80,294,26);
    ctx.fillStyle=moving?'#88aeb1':'#91ae99';ctx.fillRect(moving?154:62,63,54,34);
    if(scene==='box'){ctx.fillStyle='#b78d66';ctx.fillRect(215,63,41,34);}
    ctx.fillStyle='#274337';ctx.fillText(moving?'進む':'止まる',28,133);
  }));
const lamps={left:[4,1],right:[1,4]};
const turn=measurement('左右の明るさを二つの車輪に伝えます。左の明るさを右車輪へ渡す場合と、同じ側に渡す場合で、どちらへ曲がるかな。',
  [['lamp','明るい灯',{left:'左',right:'右'}],['wires','光を伝える先',{cross:'反対側の車輪',straight:'同じ側の車輪'}]],
  ({lamp,wires})=>{
    const [left,right]=wires==='cross'?[...lamps[lamp]].reverse():lamps[lamp];
    return [['左と右の車輪の速さ',left+'・'+right],['人形が曲がる向き',right>left?'左':'右']];
  },
  [{lamp:'left',wires:'cross'},{lamp:'right',wires:'cross'},{lamp:'right',wires:'straight'}]);

const policies=['rule','箱を見つけたとき',{wait:'止まって待つ',plan:'地図の道を先に読む',both:'止まってから通れる道を探す'}];
const detours={clear:['広間','届け先'],blocked:[]};
const combine=measurement('出発したあと、目の前の道に箱が置かれました。広間への道が開いている場合と、そこにも入れない場合に、人形が止まってから再開できるか試そう。',
  [policies,['hall','広間への道',{clear:'道が開いている',blocked:'道が閉じている'}]],
  ({rule,hall})=>{
    const path=rule==='both'?detours[hall]:[];
    return [['最初の動き',rule==='plan'?'古い地図のまま箱へ進んだ':'箱の手前で止まった'],
      ['次に通れる道',path.length?path.join(' → '):'選んでいない'],
      ['その後',path.length?'届け先に着いた':rule==='plan'?'箱の前で進めなくなった':'その場で待った']];
  },
  [{rule:'wait',hall:'clear'},{rule:'plan',hall:'clear'},{rule:'both',hall:'clear'},{rule:'both',hall:'blocked'}]);

const route=['route','森の道',{short:'石畳の近道',long:'林を回る道'}];
const conditionsByDay={dry:0,wet:0.5,fog:null};
const weather=['weather','道の様子',{dry:'乾いている',wet:'濡れている',fog:'霧で未確認'}];
const cost=(route,risk)=>route==='long'?3:risk===null?null:1+8*risk;
const display=value=>value===null?'まだ分からない':value+'枚';
const choose=measurement('近道には札を一枚使い、濡れた石で滑ると八枚余計に使います。林を回る道は三枚です。近い道を選ぶ、使う札の平均で選ぶ、目前の箱で止まる、の三つの決まりを試そう。',
  [['rule','人形に渡す決まり',{react:'目の前に箱があれば止まる',short:'一番短い道を選ぶ',mean:'札を使う平均が少ない道を選ぶ'}]],
  ({rule})=>{
    const risk=conditionsByDay.wet;
    const choice=rule==='short'?'short':rule==='mean'?(cost('short',risk)<cost('long',risk)?'short':'long'):null;
    return [['選んだ動き',choice?route[2][choice]:'箱の手前で止まる'],['予定した札の平均',choice?display(cost(choice,risk)):'道を選んでいない']];
  },
  [{rule:'react'},{rule:'short'},{rule:'mean'}],
  ({rule})=>picture('近道と林を回る道',ctx=>{
    ctx.strokeStyle='#9cb9a7';ctx.lineWidth=9;ctx.beginPath();ctx.moveTo(42,77);ctx.lineTo(301,77);ctx.stroke();
    ctx.beginPath();ctx.moveTo(42,77);ctx.lineTo(112,130);ctx.lineTo(238,130);ctx.lineTo(301,77);ctx.stroke();
    ctx.fillStyle='#bc9470';ctx.fillRect(169,61,32,30);
    const [x,y]=rule==='react'?[97,77]:rule==='short'?[225,77]:[237,130];
    ctx.fillStyle='#274337';ctx.fillRect(x-7,y-7,14,14);
    ctx.fillText('近道',64,50);ctx.fillText('林を回る道',146,155);
  }));
const risk=measurement('近道では、濡れていると二度に一度ほど滑ります。乾いた日と濡れた日、林を回る道で、用意する札の平均を比べよう。',
  [route,weather],
  ({route,weather})=>[['用意する札の平均',display(cost(route,conditionsByDay[weather]))]],
  [{route:'short',weather:'dry'},{route:'short',weather:'wet'},{route:'long',weather:'wet'}]);
const recheck=measurement('出発前に霧が出ました。近道を使えると分かるまで、今の案内を止めます。係が見回って濡れた道か乾いた道かを知らせたら、行き先を決め直そう。',
  [weather],
  ({weather})=>{
    const expected=cost('short',conditionsByDay[weather]);
    const choice=expected===null?'見回りを待つ':expected<cost('long',0)?route[2].short:route[2].long;
    return [['近道に要る札の平均',display(expected)],['次の案内',choice]];
  },
  [{weather:'fog'},{weather:'dry'},{weather:'wet'}]);

export const workshopCourierControlsAndRouteCostsExperiments={
  'workshop-wire-sensors-motors-and-rules-into-a-courier':changingConditions([connectParts,turn,combine]),
  'workshop-choose-between-reflex-shortest-route-and-expected-travel-cost':changingConditions([choose,risk,recheck]),
};
