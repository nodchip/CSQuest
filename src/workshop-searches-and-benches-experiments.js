import {playEvents} from './workshop-measurements.js';

const searches = {
  prompt:'まず東の棚の輪が使えるか調べよう。西で合う輪を見つけたら取り置き、まだ探している係に合図を送ろう。',
  controls:{east:'東の棚の輪を合わせる',west:'西の棚の輪を合わせる',select:'西の輪を取り置く',north:'北と東へ合図を送る'},
  start:()=>({east:false,west:false,selected:false,signaled:false,note:''}),
  send(state,action){
    if(action==='east')return {...state,east:true,note:'東の輪は大きすぎる。'};
    if(action==='west')return {...state,west:true,note:'西の輪はぴったり合う。'};
    if(action==='select')return state.west?
      {...state,selected:true,note:'西の輪を取り置いた。'}:
      {...state,note:'西の輪が合うか、先に確かめよう。'};
    return state.selected?
      {...state,signaled:true,note:'北と東に探索を終える合図を送った。'}:
      {...state,note:'使える輪を取り置くまでは、探索を続けよう。'};
  },
  read:state=>[['東の輪',state.east?'東の輪は大きすぎる':'まだ調べていない'],['西の輪',state.west?'西の輪が合う':'まだ調べていない'],
    ['取り置いた輪',state.selected?'西の輪':'なし'],['合図を送った相手',state.signaled?'北と東':'なし'],['今の様子',state.note]],
  checks:{'東の輪が合わないことを確かめる':s=>s.east,
    '西の輪を確保し、北と東へ知らせる':s=>s.selected&&s.signaled},
};
const cleanup = {
  prompt:'北と東に一人ずつ合図を送り、すぐに報告しよう。二人に片づけの時間を取ってから、もう一度報告してみよう。',
  controls:{north:'北に合図を送る',east:'東に合図を送る',report:'リラに終わったか報告する',step:'道具を返す時間を取る',reset:'合図を送る前に戻る'},
  start:()=>({north:'探索中',east:'探索中',report:null,note:''}),
  send(state,action){
    if(action==='reset')return cleanup.start();
    if(action==='report'){
      const done=state.north==='返却済み'&&state.east==='返却済み';
      return {...state,report:done?'ready':'wait',note:done?'北と東の道具が戻った。':'道具が戻るまで待つ。'};
    }
    if(action==='step'){
      const north=state.north==='片づけ中'?'返却済み':state.north;
      const east=state.east==='片づけ中'?'返却済み':state.east;
      const returned=north!==state.north||east!==state.east;
      return {north,east,report:null,note:returned?'合図を受けた係が道具を返した。':'この間に道具を返した係はいない。'};
    }
    return state[action]==='探索中'?{...state,[action]:'片づけ中',report:null,note:'合図が届き、係が片づけを始めた。'}:
      {...state,note:'その係には合図が届いている。'};
  },
  read:s=>[['北の係',s.north],['東の係',s.east],['今の様子',s.note]],
  checks:{'二人に知らせた直後は道具が戻るまで待つ':s=>s.report==='wait'&&s.north==='片づけ中'&&s.east==='片づけ中',
    '二人が道具を戻してから報告する':s=>s.report==='ready'},
};
const ledger = {
  prompt:'東の係が帳面に書いてから合図を受ける場合を試そう。次は東の候補を手元に置いたまま合図を送り、採用した西の輪だけを書こう。',
  controls:{early:'東が共有の帳面に候補を書く',hold:'東が自分の札に候補を書く',cancel:'東に探索を終える合図を送る',publish:'西の輪を共有の帳面に書く',reset:'白紙の帳面で試す'},
  start:()=>({entries:[],local:false,discarded:false,canceled:false,note:''}),
  send(state,action){
    if(action==='reset')return ledger.start();
    if(action==='cancel')return {...state,local:false,discarded:state.local||state.discarded,canceled:true,note:'東は探索を終えた。共有の帳面はそのまま。'};
    if(action==='publish'){
      if(!state.canceled)return {...state,note:'先に東へ合図を送ろう。'};
      return {...state,entries:[...new Set([...state.entries,'西の輪'])],note:'西の輪を帳面に書いた。'};
    }
    if(state.canceled)return {...state,note:'東は探索を終えている。'};
    if(action==='hold')return {...state,local:true,note:'東の候補は本人の札にだけ残した。'};
    return {...state,entries:[...new Set([...state.entries,'東の輪'])],note:'東の輪を書いた。帳面は工房のみんなが読める。'};
  },
  read:s=>[['共有の帳面',s.entries.join('、')||'白紙'],['東の手元',s.local?'候補を書いた札':'候補の札なし'],['今の様子',s.note]],
  checks:{'合図を送っても、帳面に書いた東の候補は残る':s=>s.canceled&&s.entries.join()==='東の輪',
    '共有の帳面に採用した西の輪だけを残す':s=>s.canceled&&s.discarded&&s.entries.join()==='西の輪'},
};

const benches=['切る台','磨く台','点検台'];
const durations=[2,3,1];
const startBenches=(overlap=true)=>({time:0,overlap,jobs:Array.from({length:4},()=>({stage:0,left:durations[0],finished:null})),worked:[]});
function workMinute(state){
  const jobs=state.jobs.map(job=>({...job}));
  const worked=[];
  const unfinished=jobs.filter(job=>job.finished===null);
  const eligible=state.overlap?unfinished:unfinished.slice(0,1);
  for(let stage=0;stage<benches.length;stage++){
    const job=eligible.find(candidate=>candidate.stage===stage&&!worked.some(row=>row.job===candidate));
    if(!job)continue;
    worked.push({stage,job});
    job.left--;
    if(job.left!==0)continue;
    job.stage++;
    if(job.stage===benches.length)job.finished=state.time+1;
    else job.left=durations[job.stage];
  }
  return {...state,time:state.time+1,jobs,worked:worked.map(({stage,job})=>({stage,number:jobs.indexOf(job)+1}))};
}
function sendBenches(state,action){
  if(action==='reset'||action==='overlap'||action==='single')return startBenches(action!=='single');
  let next=state;
  while(next.jobs.some(job=>job.finished===null)){
    next=workMinute(next);
    if(action==='step')break;
  }
  return next;
}
function readBenches(state){
  return [['経過',state.time+'刻'],...benches.map((label,stage)=>[label,
    (state.worked.find(row=>row.stage===stage)?.number ?? '休み')]).map(([label,value])=>[label,typeof value==='number'?value+'番':value]),
    ['完了時刻',state.jobs.map(job=>job.finished).filter(time=>time!==null).join('、')||'まだ仕上がっていない']];
}
const starting = {
  prompt:'切るのに2刻、磨くのに3刻、点検に1刻かかります。1刻ずつ進め、まず一つ目を切り終えよう。次の刻にどの台で何番を作業したか見よう。',
  controls:{step:'1刻進める',reset:'一つ目を切る前に戻る'},
  start:startBenches,send:sendBenches,read:readBenches,
  checks:{'最初のランタンを切り終える':s=>s.time===2&&s.jobs[0].stage===1,
    '一つ目を磨く刻に二つ目を切る':s=>s.worked.some(row=>row.stage===1&&row.number===1)&&s.worked.some(row=>row.stage===0&&row.number===2)},
};
const timing = {
  prompt:'一つずつ最後の台まで運ぶ進め方と、空いた台から次のランタンを受け入れる進め方を比べよう。最初の完成時刻と四つすべてが仕上がる時刻を見よう。',
  controls:{single:'一つずつ最後まで進める並べ方にする',overlap:'空いた台から次のランタンを受け入れる',finish:'四つ仕上がるまで台を動かす'},
  start:startBenches,send:sendBenches,read:readBenches,
  checks:{'一つずつ作る時の完了時刻を記す':s=>!s.overlap&&s.jobs.every(job=>job.finished!==null),
    '作業を重ねた時の完了時刻を記す':s=>s.overlap&&s.jobs.every(job=>job.finished!==null)},
};
const seats = {
  prompt:'修理席は二つです。修理係は手伝いが終わるまで席を使います。修理係が二人座った時と、一人だけ座った時で、手伝う係が入れるか比べよう。',
  controls:{parent:'修理係を一人座らせる',helper:'手伝う係を呼ぶ',reset:'席を空けて試す'},
  start:()=>({waiting:0,completed:0,blocked:false,note:''}),
  send(state,action){
    if(action==='reset')return seats.start();
    if(action==='parent')return state.waiting===2?{...state,note:'席は二つとも使用中。'}:
      {...state,waiting:state.waiting+1,blocked:false,note:'修理係が座り、手伝いを待っている。'};
    if(state.waiting===0)return {...state,note:'手伝いを待っている係はいない。'};
    if(state.waiting===2)return {...state,blocked:true,note:'手伝う係の席がない。'};
    return {...state,waiting:0,completed:state.completed+1,blocked:false,note:'手伝いが終わり、修理係も席を立った。'};
  },
  read:s=>[['手伝いを待つ係',s.waiting+'人'],['空いた席',(2-s.waiting)+'席'],['修理を終えた係',s.completed+'人'],['今の様子',s.note]],
  checks:{'二席を埋めると手伝う係が入れない':s=>s.blocked,
    '一席を空けて修理を終える':s=>s.completed>0},
};

export const workshopSearchesAndBenchesExperiments={
  'workshop-stop-the-other-searches-after-finding-the-right-part':playEvents([searches,cleanup,ledger]),
  'workshop-move-four-lanterns-through-three-workbenches':playEvents([starting,timing,seats]),
};
