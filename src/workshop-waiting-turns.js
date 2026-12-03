import {createPreventionTrial,stepPrevention} from './deadlock-prevention.js';
import {createStarvationTrial,starvationNext,starvationStep} from './starvation.js';
import {changingConditions,measurement,playEvents} from './workshop-measurements.js';

const workers={A:'赤い前掛けの職人',B:'青い前掛けの職人'};
const keyColors={red:'赤い鍵',blue:'青い鍵'};
const actions={A:'赤い前掛けの職人を一手進める',B:'青い前掛けの職人を一手進める'};
const startKeys=mode=>createPreventionTrial(mode);

function describeWorker(s,who){
  const worker=s.workers[who];
  if(worker.stage===3)return '作業済み';
  if(worker.stage===2)return '鍵がそろった';
  if(!worker.waiting)return 'まだ待っていない';
  if(s.mode==='atomic')return '二つの鍵が空くまで待つ';
  const first=s.mode==='opposing'&&who==='B'?'blue':'red';
  const next=worker.stage===0?first:first==='red'?'blue':'red';
  return keyColors[next]+'を待つ';
}

function progressKeys(s,action){
  if(action==='reset')return {...startKeys(s.mode),note:'二つの鍵を棚へ戻しました。'};
  if(action==='ordered'||action==='atomic')return {...startKeys(action),note:'鍵を借りる決まりを変えました。'};
  const next=stepPrevention(s,action);
  if(!next)return {...s,note:s.status==='deadlocked'?'どちらの職人も相手の鍵を待っていて進めません。':'この職人は次の手を進められません。'};
  const gained=Object.keys(next.owners).filter(key=>next.owners[key]===action&&s.owners[key]!==action);
  const detail=gained.length?gained.map(key=>keyColors[key]).join('と')+'を借りた':describeWorker(next,action);
  return {...next,note:workers[action]+'：'+detail+'。'};
}

function readKeys(s){
  return [...Object.entries(s.owners).map(([id,owner])=>[keyColors[id],workers[owner]??'棚にある']),
    ...Object.keys(workers).map(who=>[workers[who],describeWorker(s,who)]),
    ['進み具合',s.status==='deadlocked'?'二人とも鍵を待ったまま':s.status==='done'?'二人とも完了':'途中']];
}

const deadlock={
  prompt:'二人とも赤と青の鍵が要ります。赤い前掛けの職人は赤い鍵から、青い前掛けの職人は青い鍵から借ります。一手ずつ交互に進めて、先に赤い前掛けの職人が待ったときと、二人とも待ったときの様子を記しましょう。',
  controls:{...actions,reset:'二つの鍵を棚へ戻して試し直す'},
  start:()=>startKeys('opposing'),send:progressKeys,read:readKeys,
  checks:{'赤い前掛けの職人が青い鍵を待つ':s=>s.workers.A.waiting&&!s.workers.B.waiting,
    '二人が互いの鍵を待つ':s=>s.status==='deadlocked'},
};
const ordering={
  prompt:'今度は二人とも赤の鍵から借りましょう。一人に鍵を渡したら、もう一人も借りに来ます。二人とも終わったところで記し、次は両方の鍵がそろったときだけ貸す方式で試してね。',
  controls:{...actions,reset:'今の決まりで試し直す',ordered:'赤の鍵から借りる方式に戻す',atomic:'両方そろったときだけ貸す'},
  start:()=>startKeys('ordered'),send:progressKeys,read:readKeys,
  checks:{'先に赤を借りる方式で片方が待ち、その後二人とも終わる':s=>s.mode==='ordered'&&s.waited&&s.status==='done',
    '両方そろったときだけ貸す方式で片方が待ち、その後二人とも終わる':s=>s.mode==='atomic'&&s.waited&&s.status==='done'},
};
const letters={
  prompt:'急ぎの手紙が毎刻一通届きます。先に来た修理より手紙を優先した場合を五刻進めましょう。次に、修理が待った時間を考えて順番を繰り上げる決まりで五刻を試してね。',
  controls:{tick:'作業台を一刻進める',fixed:'手紙を先に扱う方式で試し直す',aging:'長く待った修理を先に扱う方式で試し直す'},
  start:()=>createStarvationTrial('fixed'),
  send(s,action){
    if(action!=='tick')return {...createStarvationTrial(action),note:'五刻の作業を最初から試せます。'};
    const next=starvationNext(s);
    if(next===null)return {...s,note:'五刻の作業を終えました。'};
    const result=starvationStep(s,next);
    return {...result,note:next==='low'?'待っていた修理を終えました。':'急ぎの手紙を一通扱いました。'};
  },
  read:s=>[['経過',s.time+'刻'],['扱った手紙',s.time-s.backlog+'通'],['待つ手紙',s.backlog+'通'],
    ['修理',s.lowDone?(s.history.indexOf('low')+1)+'刻目に完了':'順番待ち']],
  checks:{'手紙が進んでも修理は待ったまま':s=>s.id==='fixed'&&s.time===5&&!s.lowDone,
    '修理は完了し、手紙が一通待つ':s=>s.id==='aging'&&s.time===5&&s.lowDone&&s.backlog===1},
};

const queues=changingConditions([
  measurement('遠い棚の記録を取りに行く仕事と、順番待ちの道具を渡す仕事をそれぞれ調べましょう。どちらも、先に待っていた一件のあとに毎刻一件ずつ届きます。初めの決まりと、長く待った仕事を先に扱う決まりで、五刻の進み方を比べよう。',
    [['place','仕事場',{shelf:'記録の棚',loan:'道具の貸出窓口'}],
      ['rule','並べ方',{default:'近い棚や新しく来た人を優先',wait:'待った時間や先に来た順を優先'}]],
    ({place,rule})=>{
      const pending=[{arrival:0,distance:4}];
      let oldServed=0,distance=0;
      for(let tick=1;tick<=5;tick++){
        pending.push({arrival:tick,distance:1});
        const loan=place==='loan';
        const prefersWaiting=rule==='wait';
        const index=loan?(prefersWaiting?0:pending.length-1):
          pending.findIndex(item=>item.distance===1||(prefersWaiting&&tick-item.arrival>=3));
        const [job]=pending.splice(index,1);
        distance+=job.distance;
        if(job.arrival===0)oldServed=tick;
      }
      return [['先に来た依頼',oldServed?oldServed+'刻目に受付':'まだ待っている'],
        ['新しく来て待つ依頼',pending.filter(job=>job.arrival>0).length+'件'],
        ...(place==='shelf'?[['歩いた距離',distance+'歩']]:[])];
    },['shelf','loan'].flatMap(place=>['default','wait'].map(rule=>({place,rule})))),
]);

const events=playEvents([deadlock,ordering,letters]);
const at=i=>i===3?queues:events;
const pos=i=>i===3?0:i;
export const workshopWaitingTurns={
  'workshop-give-the-next-worker-a-turn':{
    prompts:[...events.prompts,...queues.prompts],
    start:i=>at(i).start(pos(i)),
    controls:i=>at(i).controls(pos(i)),
    apply:(s,a,i)=>at(i).apply(s,a,pos(i)),
    view:(s,i)=>at(i).view(s,pos(i)),
    complete:(i,s)=>at(i).complete(pos(i),s),
    pending:(i,s)=>at(i).pending(pos(i),s),
  },
};
