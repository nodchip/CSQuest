import {changingConditions,measurement} from './workshop-measurements.js';
import {workshopCanvasPicture as picture} from './workshop-observation-charts-experiments.js';

const lights={left:-2,right:2,outside:3};
const view=(target,position)=>Math.abs(target-position)<=2?target-position:null;
function moveToward(target,position){
  const offset=view(target,position);
  return offset===null?position:position+Math.sign(offset);
}
const observe=measurement('灯が人形から二目盛り以内にあれば、のぞき窓に映ります。灯の場所を替え、見つけた側へ人形を一歩動かして、もう一度窓を見よう。',
  [['light','灯を置く場所',{left:'左へ二つ',right:'右へ二つ',outside:'右へ三つ'}]],
  ({light})=>{
    const target=lights[light],position=moveToward(target,0);
    return [['初めの窓',view(target,0)??'灯は見えない'],['人形が動いた位置',position],['動いたあとの窓',view(target,position)??'灯は見えない']];
  },
  [{light:'left'},{light:'right'},{light:'outside'}],
  ({light})=>picture('人形から見た灯の位置',ctx=>{
    const target=lights[light],position=moveToward(target,0);
    const place=offset=>173+offset*42;
    ctx.fillStyle='#a8c6bc';ctx.fillRect(place(position-2)-12,58,192,37);
    ctx.fillStyle='#d7a763';ctx.fillRect(place(target)-9,68,18,18);
    ctx.fillStyle='#274337';ctx.fillText('人形',place(position)-9,120);
    ctx.fillText(view(target,position)===null?'窓の外に灯がある':'窓に灯が映る',29,150);
  }));

function readAgain(mode,count){
  const positions=[0],target=2;
  for(let step=0;step<count;step++){
    const position=positions.at(-1);
    positions.push(mode==='old'?position+1:moveToward(target,position));
  }
  return positions;
}
const move=measurement('人形は灯へ一歩ずつ進みます。動くたびに窓を見直す場合と、初めの控えを使い続ける場合で、読ませる回数を替えて足取りを見よう。',
  [['mode','人形に渡す控え',{fresh:'動くたびに見直す',old:'初めの控えを使い続ける'}],
    ['count','動かしてみる回数',{1:'一回',2:'二回',3:'三回'}]],
  ({mode,count})=>{
    const positions=readAgain(mode,Number(count)),offset=view(2,positions.at(-1));
    return [['人形の足取り',positions.join(' → ')],['最後の窓',offset===0?'中央に灯が見える':offset??'灯は見えない']];
  },
  [{mode:'fresh',count:1},{mode:'fresh',count:3},{mode:'old',count:3}]);

const recover=measurement('右に見えていた灯が、今の窓には映りません。足元の安全を確かめた場所だけ、左右に一歩ずつ探せます。前の控えに従う場合と、一歩ごとに窓で確かめる場合を試そう。',
  [['mode','窓から灯が消えたとき',{old:'前の控えで右へ進む',stop:'その場に止まる',look:'確かめた範囲だけ探す'}]],
  ({mode})=>{
    const target=-3;
    const places=mode==='look'?[0,1,-1]:mode==='old'?[0,1]:[0];
    const seen=places.find(position=>view(target,position)!==null);
    return [['探した場所',places.join(' → ')],['今の灯',seen===undefined?'見つからなかった':'新しい窓で見つけた']];
  },
  [{mode:'old'},{mode:'stop'},{mode:'look'}]);

const surveys=[
  {at:1,place:'東口',clear:true},
  {at:3,place:'待避所',clear:true},
  {at:4,place:'東口',clear:false},
  {at:6,place:'東口',clear:true},
];
function mergeSurveys(filter){
  const entries=surveys.filter(filter);
  return Object.fromEntries(entries.sort((a,b)=>a.at-b.at).map(entry=>[entry.place,entry]));
}
const latest=measurement('西の人形は待避所、東の人形は東口を見回ります。以前の控えでは東口が空いていましたが、新しい控えには荷物があります。さらに後の見回りも読み、いつ出発できるか確かめよう。',
  [['records','机に広げる控え',{old:'古い控えだけ',updated:'荷物が置かれた控えまで',cleared:'荷物が片づいた控えまで'}]],
  ({records})=>{
    const limit={old:3,updated:4,cleared:6}[records];
    const seen=mergeSurveys(entry=>entry.at<=limit),east=seen['東口'];
    return [['採用した東口の控え',east.at+'番目の見回り'],['東口',east.clear?'空いている':'荷物がある'],
      ['二台の出発',records==='old'?'古い控えでは出発できると判断した':east.clear&&seen['待避所'].clear?'出発できる':'まだ待つ']];
  },
  [{records:'old'},{records:'updated'},{records:'cleared'}],
  ({records})=>picture('見回りの控えを合わせた通路',ctx=>{
    const seen=mergeSurveys(entry=>entry.at<={old:3,updated:4,cleared:6}[records]);
    ctx.fillStyle='#a0c1ac';ctx.fillRect(29,67,290,25);ctx.fillRect(143,89,48,30);
    ctx.fillStyle=seen['東口'].clear?'#547c6a':'#b48358';ctx.fillRect(282,59,31,39);
    ctx.fillStyle='#274337';ctx.fillText('西口',30,53);ctx.fillText('東口',278,53);
    ctx.fillText('待避所',144,142);ctx.fillText(seen['東口'].clear?'空き':'荷物',273,117);
  }));

const paths={center:[['西口','中央'],['東口','中央']],swap:[['中央','東口'],['東口','中央']],clear:[['中央','待避所'],['東口','中央']]};
const avoid=measurement('東口が空きました。同じ刻みに二台が動くとき、同じ場所に入る場合、同じ道ですれ違う場合、一台が待避所へ入る場合を試そう。',
  [['plan','二台が同時に進む道',{center:'両側から中央へ',swap:'東口と中央を入れ替わる',clear:'一台は待避所へ、もう一台は中央へ'}]],
  ({plan})=>{
    const [[westFrom,westTo],[eastFrom,eastTo]]=paths[plan];
    const collision=westTo===eastTo?'中央でぶつかる':westFrom===eastTo&&westTo===eastFrom?'同じ道ですれ違ってぶつかる':'二台とも通れる';
    return [['西の人形',westFrom+' → '+westTo],['東の人形',eastFrom+' → '+eastTo],['二台が同じ刻みに進むと',collision]];
  },
  [{plan:'center'},{plan:'swap'},{plan:'clear'}]);

const match=measurement('通る順を決め直して、五番の計画を送りました。西の人形にはまだ四番しか届いていません。番号と東口の空きがそろうまで、人形が出発を待てるか試そう。',
  [['west','西に届いた計画',{old:'四番のまま',current:'五番を受け取った'}],
    ['east','東口',{open:'空いている',blocked:'また荷物が置かれた'}]],
  ({west,east})=>{
    const version=west==='old'?4:5;
    return [['西と東が見ている番号',version+'・5'],['二台の出発',version!==5?'同じ番号が届くまで待つ':east==='blocked'?'東口が空くまで待つ':'同じ計画で出発できる']];
  },
  [{west:'old',east:'open'},{west:'current',east:'blocked'},{west:'current',east:'open'}]);

export const workshopLanternTrackingAndCrossingExperiments={
  'workshop-center-a-lantern-with-new-images-after-each-move':changingConditions([observe,move,recover]),
  'workshop-share-which-branch-was-seen-before-two-robots-cross':changingConditions([latest,avoid,match]),
};
