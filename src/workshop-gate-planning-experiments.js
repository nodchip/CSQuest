import {changingConditions,measurement} from './workshop-measurements.js';
import {colorGrid} from './workshop-graphics-experiments.js';

const dark=[39,50,64],blue=[113,171,222],gold=[224,179,99],red=[217,111,93];
const doorSteps={take:'鍵を取る',unlock:'鍵を外す',push:'戸を押す'};
function doorTrial(first) {
  const order=first==='ready'?['take','unlock','push']:first==='push'?['push','take','unlock']:['unlock','take','push'];
  const state={key:false,locked:true,opened:false,lamp:true};
  const history=[];
  for(const action of order){
    if(action==='take'){state.key=true;history.push('鍵を取った');}
    if(action==='unlock'){
      if(state.key)state.locked=false;
      history.push(state.key?'鍵が外れた':'鍵を持っていない');
    }
    if(action==='push'){
      if(!state.locked)state.opened=true;
      history.push(state.opened?'戸が開いた':'鍵がかかったままで開かない');
    }
  }
  return {...state,history};
}
const interval=(a,b)=>{
  const low=Math.max(a[0],b[0]),high=Math.min(a[1],b[1]);
  return low<high?[low,high]:null;
};
const writeInterval=span=>span?span[0]+'から'+span[1]+'の手前まで':'重ならない';
function cartOverlap(track,start) {
  return {place:interval([2,4],track==='same'?[3,5]:[4,6]),time:interval([1,3],[Number(start),5])};
}
const trackOptions=['track','荷車Bが通る道',{same:'目印3から5の手前まで',other:'目印4から6の手前まで'}];
const startOptions=['start','荷車Bが道に入る鐘',{3:'三つ目の鐘',2:'二つ目の鐘'}];
const doors=changingConditions([
  measurement('鍵のかかった戸を開けます。鍵はまだ手元にありません。三つの操作を行う順を変え、戸を押したときに何が起きるか、部屋の灯りも見ながら確かめましょう。',[
    ['order','戸の前ですること',{push:'戸を押す、鍵を取る、鍵を外す',unlock:'鍵を外す、鍵を取る、戸を押す',ready:Object.values(doorSteps).join('、')}],
  ],({order})=>{
    const {history,opened,lamp}=doorTrial(order);
    return [['三つの操作のあと',history.join(' → ')],['最後の戸',opened?'開いている':'閉じている'],['部屋の灯り',lamp?'ともったまま':'消えた']];
  },[{order:'push'},{order:'ready'},{order:'unlock'}],({order})=>
    colorGrid([blue,doorTrial(order).opened?gold:red,gold],3,'左は鍵、中央は戸、右は灯り。操作と結果は下に表示します。',25)),
  measurement('灯りは最初は消えています。一つ目の鐘の後に灯りをともし、三つ目の鐘の後に消します。消す人が来なかった場合も、四つ目の鐘まで様子を見ます。',[
    ['event','三つ目の鐘の後',{off:'係が灯りを消す',keep:'誰も灯りに触らない'}],
  ],({event})=>{
    const events=new Map([[1,true]]);
    if(event==='off')events.set(3,false);
    let lit=false;
    return [1,2,3,4].map(bell=>{
      const result=['鐘'+bell,lit?'灯りはともっている':'灯りは消えている'];
      lit=events.get(bell)??lit;
      return result;
    });
  },[{event:'off'},{event:'keep'}]),
  measurement('荷車Aは目印2から4の手前までを、一つ目から三つ目の鐘の手前まで使います。Bは三つ目の鐘が鳴ってから入ります。同じ道の一部を通る場合と、境で分かれている場合を比べます。',[
    trackOptions,
  ],({track})=>{
    const {place,time}=cartOverlap(track,3);
    return [['二台が使う道の共通部分',writeInterval(place)],['二台が使う時刻',writeInterval(time)],['同時に同じ道にいるか','いない']];
  },[{track:'same'},{track:'other'}]),
  measurement('荷車Bが予定より早く来ました。道と時刻をそれぞれ変え、二台が同時に同じ場所へ入るか確かめましょう。',[
    trackOptions,startOptions,
  ],({track,start})=>{
    const {place,time}=cartOverlap(track,start);
    return [['道の共通部分',writeInterval(place)],['時刻の共通部分',writeInterval(time)],
      ['二台が同時に同じ道にいるか',place&&time?'いる。入る時刻か道を変える':'いない']];
  },[{track:'same',start:2},{track:'other',start:2},{track:'same',start:3}]),
]);

const tracks={a:['b','d'],b:['c']};
function reachable(start,deep) {
  const queue=[...(tracks[start]??[])],seen=new Set();
  for(let i=0;i<queue.length;i++){
    const next=queue[i];
    if(seen.has(next))continue;
    seen.add(next);
    if(deep)queue.push(...(tracks[next]??[]));
  }
  return [...seen];
}
function routePlans(closed) {
  return [[],['東門'],['西門'],['東門','西門']].filter(candidate=>{
    if(candidate.includes(closed))return false;
    // The reduct has one fact for each gate whose opposite is absent from the candidate.
    const supported=['東門','西門'].filter((_,i)=>!candidate.includes(['西門','東門'][i]));
    return candidate.length===supported.length&&supported.every(gate=>candidate.includes(gate));
  });
}
const routes=changingConditions([
  measurement('道の帳面には、aからbとd、bからcへ行けるとあります。目の前の一本だけを見る場合と、途中の分かれ道の先までたどる場合で、どこまで行けるか比べます。',[
    ['start','出発の札',{a:'広場a',b:'分かれ道b'}],
    ['depth','調べる道',{direct:'出発から一本だけ',deep:'途中の分かれ道からも続けてたどる'}],
  ],({start,depth})=>[['行ける札',reachable(start,depth==='deep').join('、')||'なし']],
  [{start:'a',depth:'direct'},{start:'a',depth:'deep'},{start:'b',depth:'deep'}],({start,depth})=>{
    const result=reachable(start,depth==='deep');
    return colorGrid(['a','b','c','d'].map(place=>place===start?gold:result.includes(place)?blue:dark),4,
      '左からa、b、c、d。どこへ行けるかは下に表示します。',23);
  }),
  measurement('夜の見回りには、東門か西門のどちらかを使います。「西を選ばなければ東」「東を選ばなければ西」という二枚の決まりを、門の選び方に当てはめてみましょう。',[
    ['plan','見回りに入れる門',{east:'東門だけ',west:'西門だけ',both:'東門と西門',none:'どちらも選ばない'}],
  ],({plan})=>{
    const selected={east:['東門'],west:['西門'],both:['東門','西門'],none:[]}[plan];
    const valid=routePlans('').some(gates=>gates.length===selected.length&&gates.every(gate=>selected.includes(gate)));
    return [['二枚の決まりと合うか',valid?'合う':plan==='both'?'両方を選ぶと、どちらを選ぶ理由もなくなる':'選ばない門の反対側を選ぶ決まりが働く']];
  },[{plan:'east'},{plan:'west'},{plan:'both'},{plan:'none'}]),
  measurement(['一つの門が閉まりました。東門を閉じた場合と西門を閉じた場合で、どの見回り案が残りますか？',
    '見回りには「西門を使わないなら東門」「東門を使わないなら西門」の二つの決まりがあります。閉じた門は使えません。両方の門が開いている場合と比べてください。'],[
    ['closed','通れない門',{none:'どちらも通れる',east:'東門',west:'西門'}],
  ],({closed})=>{
    const options=routePlans({none:'',east:'東門',west:'西門'}[closed]);
    return [['残った見回りの案',options.map(gates=>gates.join('と')).join('、')],['案の数',options.length+'通り']];
  },[{closed:'none'},{closed:'east'},{closed:'west'}]),
]);

const chores={
  鍵を拾う:state=>!state.key&&!state.open?{...state,key:true}:null,
  門を開ける:state=>state.key&&!state.open?{...state,open:true}:null,
  灯りを届ける:state=>state.open&&!state.delivered?{...state,delivered:true}:null,
};
const actions=Object.entries(chores);
function delivery(start,limit) {
  let candidates=[{state:start,steps:[]}];
  for(let time=0;time<=limit;time++){
    const result=candidates.find(row=>row.state.delivered);
    if(result)return result.steps;
    candidates=candidates.flatMap(row=>actions.flatMap(([step,apply])=>{
      const state=apply(row.state);
      return state?[{state,steps:[...row.steps,step]}]:[];
    }));
  }
  return null;
}
function fixedSchedule(length) {
  const available=Object.keys(chores);
  let schedules=[[]];
  for(let time=0;time<length;time++)schedules=schedules.flatMap(plan=>available.map(step=>[...plan,step]));
  return schedules.find(plan=>plan.reduce((state,step)=>state&&chores[step](state),{open:false,key:false})?.delivered);
}
const deliveries=changingConditions([
  measurement('地図では、門を抜ける道はいつも同じに見えます。灯りを届けに行くとき、門が開いている場合と、鍵を拾って開けなければいけない場合を比べます。',[
    ['gate','最初の門',{open:'開いている',shut:'鍵がかかっている'}],
  ],({gate})=>{
    const path=delivery({open:gate==='open',key:false},3);
    return [['届ける順',path.join(' → ')],['手数',path.length]];
  },[{gate:'open'},{gate:'shut'}],({gate})=>{
    const path=delivery({open:gate==='open',key:false},3);
    return colorGrid(Object.keys(chores).map(step=>path.includes(step)?gold:dark),3,'左から鍵、門、配達。必要だった手順は下に表示します。',23);
  }),
  measurement('東門と西門のどちらへも灯りを届けられます。それぞれに合う鍵が要ります。どの鍵を持って出るか変え、門の前で止まるか、開けて届けられるかを確かめます。',[
    ['gate','向かう門',{east:'東門',west:'西門'}],
    ['key','手元にある鍵',{east:'東門の鍵',west:'西門の鍵'}],
  ],({gate,key})=>{
    const path=delivery({open:false,key:gate===key},2);
    return [['持ってきた鍵で',path?'門を開けて灯りを届けた':'この門は開かなかった']];
  },[{gate:'east',key:'west'},{gate:'east',key:'east'},{gate:'west',key:'east'},{gate:'west',key:'west'}]),
  measurement('古い書庫の門は閉まっていて、鍵は落ちています。操作を二回までに限る場合と三回までできる場合で、鍵を拾うところから灯りを届けられるか比べます。',[
    ['turns','灯りを届けるまでに使える手',{2:'二手まで',3:'三手まで'}],
  ],({turns})=>{
    const path=fixedSchedule(Number(turns));
    return [['見つかった手順',path?.join(' → ')??'この手数ではまだ届けられなかった']];
  },[{turns:2},{turns:3}]),
]);

export const workshopGatePlanningExperiments={
  'workshop-track-what-a-door-action-changes-and-when-a-track-is-shared':doors,
  'workshop-ask-for-a-reachable-gate-or-for-a-complete-consistent-plan':routes,
  'workshop-choose-how-to-plan-the-same-delivery-before-moving':deliveries,
};
