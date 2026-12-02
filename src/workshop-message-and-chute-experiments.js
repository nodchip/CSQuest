import {playEvents} from './workshop-measurements.js';

const message={
  prompt:'西の札には1と書いてあります。東へその数を送り、手元の札を2に書き替えてから東の受け箱を開けましょう。そのあとでもう一度、箱を調べます。',
  controls:{send:'西の札の数を東へ送る',change:'西の札を2に書き替える',receive:'東の箱から伝言を一通取る',reset:'最初から試す'},
  start:()=>({value:1,queue:[],took:null,received:false,emptyRead:false,note:''}),
  send(state,action){
    if(action==='reset')return message.start();
    if(action==='change')return {...state,value:2,took:null,emptyRead:false,note:'西の札だけを2に書き替えた。'};
    if(action==='send')return {...state,queue:[...state.queue,state.value],took:null,emptyRead:false,note:'西の札の'+state.value+'を写して送った。'};
    const [first,...queue]=state.queue;
    if(first===undefined)return {...state,took:null,emptyRead:true,note:'東の受け箱には残っていない。'};
    return {...state,queue,took:first,received:true,emptyRead:false,note:'東は送った時の'+first+'を受け取った。'};
  },
  read:({value,queue,note})=>[['西の札',String(value)],['東に届いている伝言',queue.length+'通'],['今回の結果',note]],
  checks:{
    '西の札を2にしたあとで東が1を受け取る':s=>s.value===2&&s.took===1,
    '一通受け取ったあと、空になった箱を調べる':s=>s.received&&s.emptyRead,
  },
};
const commonLedger={
  prompt:'二人は机の上の同じ帳面を開きます。西が最初の数を読んだあと、東が1を2に書き替えたら、西に何が見えるか確かめましょう。',
  controls:{read:'西が共用の帳面を読む',exchange:'東が共用の帳面の1を2に替える',reset:'最初から試す'},
  start:()=>({value:1,read:null,note:''}),
  send(state,action){
    if(action==='reset')return commonLedger.start();
    if(action==='exchange')return {value:2,read:null,note:state.value===2?'共用の帳面はすでに2になっている。':'東が共用の帳面の1を2に書き替えた。'};
    return {...state,read:state.value,note:'西が共用の帳面から'+state.value+'を読んだ。'};
  },
  read:({value,read,note})=>[['共用の帳面',String(value)],['西が今読んだ数',read===null?'まだ読んでいない':String(read)],['今回の結果',note]],
  checks:{'西が最初の1を読む':s=>s.read===1,'東が書き替えた数を西が読む':s=>s.read===2},
};
const copiedLedger={
  prompt:'本館と別館の書庫では、「荷の数」という同じ名前の帳面を置いています。本館で書き替えてから、別館へ新しい写しを届ける前と後の数を見比べましょう。',
  controls:{change:'本館の帳面の1を2に替える',copy:'本館の新しい写しを別館へ届ける',
    read:'本館と別館の帳面を開く',reset:'最初から試す'},
  start:()=>({hall:1,annex:1,observed:false,note:''}),
  send(state,action){
    if(action==='reset')return copiedLedger.start();
    if(action==='change')return {...state,hall:2,observed:false,note:'本館の帳面を2にした。'};
    if(action==='copy')return {...state,annex:state.hall,observed:false,note:'別館へ本館の写しを届けた。'};
    const join=state.hall===state.annex?'、別館も':'、別館は';
    return {...state,observed:true,note:'本館は'+state.hall+join+state.annex+'。'};
  },
  read:({hall,annex,observed,note})=>[['帳面の名前','荷の数'],
    ['本館で見えた数',observed?String(hall):'まだ開いていない'],['別館で見えた数',observed?String(annex):'まだ開いていない'],['今回の結果',note]],
  checks:{'別館へ届ける前の数を見比べる':s=>s.observed&&s.hall===2&&s.annex===1,
    '新しい写しを届けたあとで数を照合する':s=>s.observed&&s.hall===2&&s.annex===2},
};

const slips=['月','星','雲'];
const chuteControls={
  take:'伝言口から札を取る',send:'開いている書き口から月・星・雲の札を送る',close:'書き口を一つ閉じる',
  two:'一度に取る上限を2枚にする',sixteen:'一度に取る上限を16枚にする',reset:'最初から試す',
};
function chute({prompt,actions,writers=1,ready=false,checks}){
  const start=()=>({writers,queue:ready?slips:[],sent:ready,limit:16,last:null,note:''});
  return {
    prompt,start,controls:Object.fromEntries([...actions,'reset'].map(action=>[action,chuteControls[action]])),
    send(state,action){
      if(action==='reset')return start();
      if(action==='two'||action==='sixteen'){
        const limit=action==='two'?2:16;
        return {...state,limit,last:null,note:'一度に取る上限を'+limit+'枚にした。'};
      }
      if(action==='close'){
        if(!state.writers)return {...state,note:'使っていた書き口はすべて閉じた。'};
        return {...state,writers:state.writers-1,last:null,note:'書き口を一つ閉じた。残りは'+(state.writers-1)+'口。'};
      }
      if(action==='send'){
        if(!state.writers||state.sent)return {...state,note:state.sent?'この三枚はすでに送った。':'閉じた書き口からは送れない。'};
        return {...state,queue:slips,sent:true,last:null,note:'月、星、雲の札が伝言口に届いた。'};
      }
      const taken=state.queue.slice(0,state.limit);
      if(taken.length)return {...state,queue:state.queue.slice(taken.length),last:taken.length,
        note:'「'+taken.join('・')+'」の'+taken.length+'枚を取った。'};
      return {...state,last:state.writers?'open':'end',note:state.writers?
        'いま取れる札はない。書き口は開いている。':'これで伝言は終わり。書き口はすべて閉じている。'};
    },
    read:({writers,queue,limit,note})=>[['開いている書き口',writers+'口'],['伝言口に残る札',queue.length+'枚'],
      ['一度に取る上限',limit+'枚'],['今回の結果',note]],
    checks,
  };
}
const waiting=chute({
  prompt:'向こうに書き手が一人います。まだ札が来ていない時と、向こうから三枚の札を送ったあとで、伝言口を調べましょう。',
  actions:['take','send'],
  checks:{
    '書き口が開いたまま空の伝言口を調べる':s=>s.last==='open'&&!s.sent,
    'あとから届いた三枚を取る':s=>s.last===3,
  },
});
const batch=chute({
  prompt:'伝言口に月、星、雲の順で三枚の札があります。最初は上限を2枚にし、次は16枚にして取りましょう。全部取ったあとにも、もう一度調べます。',
  actions:['two','sixteen','take'],ready:true,
  checks:{
    '上限2枚で取り、1枚残しておく':s=>s.limit===2&&s.last===2&&s.queue.length===1,
    '上限16枚で残っていた1枚を取る':s=>s.limit===16&&s.last===1,
    '札がなくなっても書き手がいることを確かめる':s=>s.last==='open',
  },
});
const closing=chute({
  prompt:'書き口は二つあります。片方だけ閉じて空の伝言口を調べ、もう片方から三枚を送って閉じましょう。最後の書き口が閉じたら、札が残っている場合と取り切った場合を比べます。',
  actions:['close','send','take'],writers:2,
  checks:{
    '片方だけ閉じてもまだ伝言が来ると確かめる':s=>s.writers===1&&s.last==='open'&&!s.sent,
    '両方閉じたあとで残っていた三枚を取る':s=>s.writers===0&&s.last===3,
    '札を取り切ったあとで伝言の終わりを確かめる':s=>s.last==='end',
  },
});

export const workshopMessageAndChuteExperiments={
  'workshop-choose-how-the-workshops-pass-a-value':playEvents([message,commonLedger,copiedLedger]),
  'workshop-read-the-chute-until-all-its-writers-have-left':playEvents([waiting,batch,closing]),
};
