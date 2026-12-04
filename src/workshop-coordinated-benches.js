import {parallelEnergyResult} from './parallel-energy.js';
import {changingConditions,measurement,playEvents} from './workshop-measurements.js';

const lamps = ['一番','二番','三番','四番'];
const relayNames = {direct:'門から直接',left:'東の中継',right:'西の中継'};
const wiring = {
  prompt:'門には二つの合図が入り、一つの出口から四つの灯りを動かします。出口一つにつき重さは6まで。各灯りをつないで、直接つなぐ場合と中継で分ける場合を記そう。',
  fields:lamps.map((label,index)=>[index,label+'の灯り',relayNames]),
  values:state=>state.branches,
  controls:Object.fromEntries(lamps.flatMap((label,index)=>Object.entries(relayNames)
    .map(([branch,name])=>[index+':'+branch,label+'の灯り：'+name]))),
  start:()=>({branches:lamps.map(()=> 'direct')}),
  send(s,action){
    const [slot,branch]=action.split(':');
    return {branches:s.branches.map((old,index)=>index===Number(slot)?branch:old),note:lamps[slot]+'の灯りを、'+relayNames[branch]+'につなぎました。'};
  },
  read(s){
    const count=branch=>s.branches.filter(value=>value===branch).length;
    const left=2*count('left'),right=2*count('right');
    const gate=2*count('direct')+(left?2:0)+(right?2:0);
    const overloaded=Math.max(gate,left,right)>6;
    return [['入ってくる合図',2],['出口にかかる重さ',[gate,left,right].join('、')+'（門、東、西）'],
      ['合図が届くまで',overloaded?'重すぎて点灯を確かめられない':left||right?'最後の灯りまで2刻':'最後の灯りまで1刻'],
      ...s.branches.map((branch,index)=>[lamps[index]+'の灯り',relayNames[branch]])];
  },
  checks:{
    '四つとも門につなぐ':s=>s.branches.every(branch=>branch==='direct'),
    '東と西の中継に二つずつつなぐ':s=>s.branches.filter(branch=>branch==='left').length===2&&s.branches.filter(branch=>branch==='right').length===2,
  },
};
const strength={normal:'いつもの強さ',soft:'五分の四の強さ'};
const pace={fast:'100回ずつ',slow:'50回ずつ'};
const switching=measurement('灯りを点けたり消したりするたびに力を使います。灯りは同じまま、合図の強さと切り替える速さを変えて量を比べよう。',
  [['strength','合図の強さ',strength],['pace','同じ時間で切り替える回数',pace]],row=>{
    const voltage=row.strength==='normal'?1:0.8;
    const frequency=row.pace==='fast'?100:50;
    const draw=0.5*voltage**2*frequency/100;
    return [['切り替えに使う力',draw.toFixed(2)+'目盛り'],['いつもの強さと速さに対して',Math.round(draw/0.5*100)+'%']];
  },[{strength:'normal',pace:'fast'},{strength:'soft',pace:'fast'},{strength:'soft',pace:'slow'}]);
const workloads={short:'準備が短い注文',long:'準備が長い注文'};
const teams={one:'1台',two:'2台',four:'4台'};
const teamSize={one:1,two:2,four:4};
const benchRead=({work,team})=>{
  const {seconds,watts,joules}=parallelEnergyResult(work,teamSize[team]);
  return [['かかった時間',seconds+'刻'],['一刻あたりに使う力',watts+'目盛り'],['使った力の合計',joules+'目盛り']];
};
const orderScenes=changingConditions([
  switching,
  measurement('準備が短い注文と長い注文を、それぞれ1台、2台、4台で試そう。いちばん早い組み合わせと、使った力の合計が少ない組み合わせを比べてね。',
    [['work','注文',workloads],['team','使う台',teams]],benchRead,
    Object.keys(workloads).flatMap(work=>Object.keys(teams).map(team=>({work,team})))),
  measurement('準備が長い注文が来ました。使える力の合計は50目盛り。10刻では何が足りず、依頼人が12刻まで待てるとどの台数で間に合うか、確かめよう。',
    [['deadline','依頼人が待てる時間',{short:'10刻',long:'12刻'}],['team','使う台',teams]],({deadline,team})=>{
      const {seconds,joules}=parallelEnergyResult('long',teamSize[team]);
      const wait=deadline==='short'?10:12;
      const missing=[seconds>wait?'時間が'+(seconds-wait)+'刻足りない':'',joules>50?'使った力が'+(joules-50)+'目盛り多い':''].filter(Boolean);
      return [...benchRead({work:'long',team}),['依頼人への返事',missing.join('、')||'期限と使える力の両方に収まった']];
    },[{deadline:'short',team:'two'},{deadline:'short',team:'four'},{deadline:'long',team:'two'}]),
]);
const wiringEvents=playEvents([wiring]);

const numbers=[2,5,1,4];
const laneJob={each:'一枚ずつ17を足す',previous:'直前の答えを足していく'};
const working={one:'一枚ずつ動かす',four:'四枚いっしょに動かす'};
const calculations=measurement('四枚の札に「2、5、1、4」とあります。どの札にも17を足す仕事と、直前の札の答えを足していく仕事を、一枚ずつと四枚いっしょで試そう。最初の札には前の答えがないので、書いてある数をそのまま使います。',
  [['job','札の仕事',laneJob],['work','札の動かし方',working]],({job,work})=>{
    if(job==='previous'&&work==='four')return [['札の答え','先頭の2だけ'],['仕事の様子','二枚目からは直前の札の答えを待っている']];
    let previous=0;
    const values=numbers.map(value=>job==='each'?value+17:(previous+=value));
    return [['札の答え',values.join('、')],['仕事の様子',work==='four'?'同じ刻に四枚できた':'一枚ずつ四刻かかった']];
  },Object.keys(laneJob).flatMap(job=>Object.keys(working).map(work=>({job,work}))));
const checkRig=measurement('別の係が、札がどんな順番で動き、答えが正しいかを見届けます。四枚を束ねる仕掛けを置くかどうか決め、札の答えと係の記録を照らし合わせよう。',
  [['job','札の仕事',laneJob],['rig','台の仕掛け',{single:'一枚ずつ通せる台',bundle:'四枚も束ねられる台'}]],({job,rig})=>{
    const bundled=job==='each'&&rig==='bundle';
    const expected=job==='each'?[19,22,18,21]:[2,7,8,12];
    const recorded=job==='each'?numbers.map(value=>value+17):numbers.map((_,index)=>numbers.slice(0,index+1).reduce((sum,value)=>sum+value,0));
    return [['一度に通した札',bundled?'四枚':'一枚'],['係が読んだ答え',recorded.join('、')],
      ['見本との照合',recorded.every((value,index)=>value===expected[index])?'四枚とも同じ':'違いがある']];
  },[{job:'each',rig:'single'},{job:'each',rig:'bundle'},{job:'previous',rig:'bundle'}]);
const firstOrder=[2,5,1,4];
const startHandoff=()=>({prep:false,sent:false,next:false,returned:null,total:null,early:false,overlap:false});
const handoff={
  prompt:'最初の注文を銀の台へ届け、答えが返ってから合計を出します。銀の台が働く間に次の注文も進めよう。同じ盆に次の札を置いたり、答えが戻る前に合計したりすると、どうなるかな？',
  controls:{prepare:'最初の注文を整える',send:'最初の注文を銀の台へ渡す',early:'返った札の合計を出す',
    reuse:'次の注文の札を同じ盆に置く',separate:'次の注文の札を別の盆に置く',receive:'銀の台から札を受け取る',reset:'注文を最初から始める'},
  start:startHandoff,
  send(s,a){
    if(a==='reset')return {...startHandoff(),note:'注文を最初から始めます。'};
    if(a==='prepare'&&!s.prep)return {...s,prep:true,note:'2刻で最初の札を整えました。'};
    if(a==='send'&&s.prep&&!s.sent)return {...s,sent:true,note:'3刻に銀の台へ札が着きました。5刻まで銀の台で計算します。'};
    if(a==='early'&&s.returned){
      const total=s.returned.reduce((sum,value)=>sum+value,0);
      return {...s,total,note:'届いた札の合計'+total+'を求め、7刻に注文を仕上げました。'};
    }
    if(a==='early'&&s.sent&&!s.returned)return {...s,early:true,note:'答えの札がまだ返っていないので、合計を出せません。'};
    if(a==='reuse'&&s.sent&&!s.returned)return {...s,overlap:true,note:'その盆は銀の台で使っています。次の札を置けません。'};
    if(a==='separate'&&s.sent&&!s.returned)return {...s,next:true,note:'銀の台が働く3〜5刻の間に、別の盆で次の注文を整えました。'};
    if(a==='receive'&&s.sent&&!s.returned){
      const returned=firstOrder.map(value=>value+17);
      return {...s,returned,note:'6刻に答えの札（'+returned.join('、')+'）が届きました。'};
    }
    return {...s,note:'札の場所を見て、いま進められる作業を選びましょう。'};
  },
  read:s=>[['最初の注文',s.total!==null?'7刻に仕上がった（合計'+s.total+'）':s.returned?'6刻に札が返った':s.sent?'銀の台にある':s.prep?'渡す札を整えた':'まだ手を付けていない'],
    ['次の注文',s.next?'銀の台が働く間に別の盆で整えた':'まだ整えていない'],
    ['先に合計を出せるか',s.early?'答えを待つよう止められた':'先に合計を出していない'],
    ['同じ盆を使えるか',s.overlap?'前の札が使っている間は止められた':'前の札を置いた盆を使っていない']],
  checks:{
    '答えが届く前に合計を出せるか調べる':s=>s.early,
    '最初の注文を処理している間に同じ盆を使えるか調べる':s=>s.overlap,
    '別の盆で次の注文を整え、最初の注文の合計を出す':s=>s.next&&s.total!==null,
  },
};
const benches=measurement('木の台だけなら札を順に処理します。銀の台なら札を四枚ずつ処理でき、送りと戻りに一刻ずつかかります。二枚の注文と十六枚の注文でどちらが早く届くか測ろう。',
  [['order','注文の大きさ',{small:'札が二枚',large:'札が十六枚'}],['bench','仕立てる場所',{wood:'木の台だけ',silver:'銀の台にも渡す'}]],({order,bench})=>{
    const cards=order==='small'?2:16;
    const stages=bench==='wood'?[1,cards,1]:[2,1,Math.max(2,Math.ceil(cards/4)),1,1];
    return [['送りと戻り',bench==='silver'?'合計2刻':'受渡しなし'],['全部にかかる時間',stages.reduce((sum,t)=>sum+t,0)+'刻']];
  },[{order:'small',bench:'wood'},{order:'small',bench:'silver'},{order:'large',bench:'wood'},{order:'large',bench:'silver'}]);
const trainScenes=changingConditions([calculations,checkRig,benches]);
const handoffEvents=playEvents([handoff]);

function withEvents(stages,events,at){
  const stageType=i=>i===at?events:stages;
  const index=i=>i===at?0:i-(i>at?1:0);
  const prompts=stages.prompts.slice();
  prompts.splice(at,0,events.prompts[0]);
  return {
    prompts,
    start:i=>stageType(i).start(index(i)),
    controls:i=>stageType(i).controls(index(i)),
    apply:(s,a,i)=>stageType(i).apply(s,a,index(i)),
    view:(s,i)=>stageType(i).view(s,index(i)),
    complete:(i,s)=>stageType(i).complete(index(i),s),
    pending:(i,s)=>stageType(i).pending(index(i),s),
  };
}

export const workshopCoordinatedBenches={
  'workshop-share-the-load-without-wasting-power':withEvents(orderScenes,wiringEvents,0),
  'workshop-let-different-machines-share-the-work':withEvents(trainScenes,handoffEvents,2),
};
