import {playEvents} from './workshop-measurements.js';

const people=['甲','乙','丙','丁'];
const batchControls={versions:'札の控えを取ってから書き、変わっていたら書き直す',lock:'共通の鍵を取った人から書く',
  advance:'次の一回の仕事を進める'};
function batchScene({prompt,shared,checks}){
  const start=()=>({mode:null,pending:people,round:0,retries:0,waits:0,log:[],note:''});
  return {
    prompt,controls:batchControls,start,
    send(state,action){
      if(action!=='advance')return {...start(),mode:action,note:'四人が書き始める前に戻して試す。'};
      if(!state.mode||!state.pending.length)return {...state,note:state.mode?'四人の仕事は済んだ。':'仕事の進め方を選ぼう。'};
      const keyOf=person=>shared?'共用':person;
      const atStart=new Map(state.pending.map(person=>[keyOf(person),state.round]));
      const changed=new Map(atStart);
      const remaining=state.pending.filter((person,i)=>{
        if(state.mode==='lock')return i!==0;
        const key=keyOf(person);
        if(changed.get(key)!==atStart.get(key))return true;
        changed.set(key,atStart.get(key)+1);
        return false;
      });
      const retries=state.retries+(state.mode==='versions'?remaining.length:0);
      const waits=state.waits+(state.mode==='lock'?remaining.length:0);
      const done=people.length-remaining.length;
      const log=[...state.log,{done,pending:remaining.length}];
      const note=remaining.length===0?state.mode==='versions'?'四人とも済み、書き直しは'+retries+'回。':
        '四人とも済み。鍵を待った延べ回数は'+waits+'回。':
        state.mode==='lock'&&state.round===0?'済んだのは一人。鍵待ちは'+remaining.length+'人。':
        '済んだのは'+done+'人。次の回も必要な人は'+remaining.length+'人。';
      return {...state,pending:remaining,round:state.round+1,retries,waits,log,note};
    },
    read:({pending,round,retries,waits,log,note})=>[
      ['仕事を進めた回数',round+'回'],['作業が残る係',pending.join('、')||'なし'],['書き直し',retries+'回'],
      ['同じ回に鍵を取れず待った延べ回数',waits+'回'],
      ...log.map((row,i)=>[(i+1)+'回目のあと',row.done+'人済み、'+row.pending+'人が次の回へ']),['今回の結果',note],
    ],
    checks,
  };
}
const separate=batchScene({
  prompt:'四人は別々の札を書き替えます。自分の札の控えと照合して書く場合と、全員が一つの鍵を使う場合で、最初の一回に何が起きるか比べましょう。',
  shared:false,
  checks:{'別々の札を照合し、四人とも書き直さず終える':s=>s.mode==='versions'&&s.round===1&&s.pending.length===0,
    '共通の鍵では最初の一人が終わり、三人が待つ':s=>s.mode==='lock'&&s.round===1&&s.waits===3},
});
const shared=batchScene({
  prompt:'今度は四人とも同じ札を書き替えます。その回の始めに全員が同じ控えを取る場合と、鍵を一人ずつ使う場合を試しましょう。',
  shared:true,
  checks:{'同じ札を照合する方法で四人の書き直しを数える':s=>s.mode==='versions'&&s.pending.length===0&&s.retries===6,
    '共通の鍵の順番で四人を終わらせ、待った回数を数える':s=>s.mode==='lock'&&s.pending.length===0&&s.waits===6},
});

const uneven={
  prompt:'甲は札の控えを取ってから書き替えます。間に乙が書き替えると甲の控えは古くなります。三回続けたあと、乙を待たせて甲が書けるか試しましょう。',
  controls:{read:'甲が今の札を控えに写す',b:'乙が今の札を書き替える',apply:'甲が控えと照合して書き替える',reset:'最初から試す'},
  start:()=>({revision:0,snapshot:null,failed:0,wrote:false,note:''}),
  send(state,action){
    if(action==='reset')return uneven.start();
    if(action==='read')return {...state,snapshot:state.revision,note:'甲が今の'+state.revision+'番を写した。'};
    if(action==='b')return {...state,revision:state.revision+1,note:'乙が札を書き替えた。'};
    if(state.snapshot===null)return {...state,note:'甲が先に控えを取ろう。'};
    if(state.snapshot!==state.revision){
      const failed=state.failed+1;
      return {...state,snapshot:null,failed,note:failed>=3?'甲は'+failed+'回書き直した。乙の仕事は進んでいる。':'甲の控えは古くなり、書き直す。'};
    }
    return {...state,snapshot:null,revision:state.revision+1,wrote:true,note:'甲が札の書き替えを終えた。'};
  },
  read:({revision,snapshot,failed,wrote,note})=>[['今の札',revision+'番'],['甲の控え',snapshot===null?'なし':snapshot+'番'],
    ['甲の書き直し',failed+'回'],['甲が書き替えたか',wrote?'書き替えた':'まだ'],['今回の結果',note]],
  checks:{
    '甲が一度書き直しになったことを記録する':s=>s.failed===1&&!s.wrote,
    '乙が先に書くと甲が三回書き直すことを記録する':s=>s.failed===3&&!s.wrote,
    '甲が控えを取ったあと先に書き替える':s=>s.wrote,
  },
};

const work=[
  {name:'荷札',reported:2,done:2},{name:'台車',reported:4,done:4},{name:'灯り',reported:6,done:6},
];
const stall=[
  work[0],{name:'台車',reported:3,done:4,failed:true},work[2],
];
const closingControls={tick:'次の知らせや片づけまで待つ',close:'駅の作業場の戸を閉められるか確かめる',inspect:'中間の点検を確かめる',reset:'日暮れの最初から試す'};
function closingScene({prompt,tasks=work,barrier=null,actions,checks,doneNote}){
  const events=[...new Set(tasks.flatMap(task=>[task.reported,task.done]).concat(barrier===null?[]:[barrier]))].sort((a,b)=>a-b);
  const start=()=>({time:0,last:null,note:''});
  return {
    prompt,controls:Object.fromEntries([...actions,'reset'].map(key=>[key,closingControls[key]])),start,
    send(state,action){
      if(action==='reset')return start();
      const {time}=state;
      if(action==='tick'){
        const next=events.find(event=>event>time);
        return next===undefined?{...state,note:'三つの台の道具が戻った。'}:{time:next,last:null,note:next+'刻みまで待った。'};
      }
      const remaining=tasks.filter(task=>task.done>time);
      if(action==='inspect'){
        if(time<barrier)return {...state,note:'中間の点検がそろうまで少し待とう。'};
        return {...state,last:'inspected',note:remaining.length?'中間の点検はそろったが、まだ仕事が残っている。':'中間の点検も三つの仕事も済んでいる。'};
      }
      if(!remaining.length)return {...state,last:'closed',note:doneNote};
      const failure=tasks.some(task=>task.failed&&task.reported<=time);
      const note=failure?'台車の失敗は記録したが、まだ片づけが残っている。':remaining.length===2?
        'まだ二つの台が道具を使っている。':'道具が戻っていない台が'+remaining.length+'つある。';
      return {...state,last:'waiting',note};
    },
    read:({time,note})=>[['時刻',time+'刻み'],...(barrier===null?[]:[['中間の点検',time<barrier?'二人が済ませ、あと一人を待つ':'三人そろった']]),...tasks.map(({name,reported,done,failed})=>[name,
      time<reported?'作業中':(failed?'失敗の知らせ':'仕事の報告')+'・'+(time<done?'片づけ中':'片づいた')]),['今回の結果',note]],
    checks,
  };
}
const allDone=closingScene({
  prompt:'作業場の三つの台はそれぞれ違う時に片づきます。一つ目が片づいた時と、最後の台が片づいた時に、戸を閉められるか確かめよう。',
  actions:['tick','close'],doneNote:'6刻みで三つの台を閉めた。',
  checks:{'最初の台だけ片づいても戸を閉められないと記録する':s=>s.last==='waiting'&&s.time===2,
    '全部の台の片づけを待って戸を閉める':s=>s.last==='closed'},
});
const failedTask=closingScene({
  prompt:'台車の点検は失敗しますが、係は片づけを続け、灯りの係も作業中です。失敗の知らせが来た時と、全部の道具が戻った時を比べましょう。',
  tasks:stall,actions:['tick','close'],doneNote:'失敗の記録を残し、三つの台を閉めた。',
  checks:{'失敗の知らせを受けても片づけを待つ':s=>s.last==='waiting'&&s.time===3,
    '三つの台が片づいたあと失敗の知らせも残して閉める':s=>s.last==='closed'},
});
const checkpoint=closingScene({
  prompt:'二人が先に中間の点検を済ませ、最後の一人を待っています。三人そろったら、それぞれの仕事を続けます。この点検がそろう時と、全部の道具が戻る時を区別しましょう。',
  barrier:1,actions:['tick','inspect','close'],doneNote:'全部の仕事と片づけを確かめ、戸を閉めた。',
  checks:{'中間の点検がそろっても仕事が残ると確かめる':s=>s.last==='inspected'&&s.time===1,
    '全部の仕事を終え、全員の片づけも済んでから閉める':s=>s.last==='closed'},
});

export const workshopUpdatesAndClosingExperiments={
  'workshop-decide-when-to-wait-and-when-to-retry-an-update':playEvents([separate,shared,uneven]),
  'workshop-close-only-after-the-last-bench-has-finished':playEvents([allDone,failedTask,checkpoint]),
};
