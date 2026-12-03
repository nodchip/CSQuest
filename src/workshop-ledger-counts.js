import {playEvents} from './workshop-measurements.js';

const startCount=mode=>({mode,count:4,notes:{},finished:[],owner:null,blocked:false});
const labels={east:'東の受付',west:'西の受付'};
const labelActions=(actions)=>Object.fromEntries(Object.entries(labels).flatMap(([id,name])=>
  Object.entries(actions).map(([action,label])=>[id+':'+action,name+'が'+label])));
const readWrite=labelActions({read:'台帳の数を控える',write:'控えの数に一個足して書く'});
const add=labelActions({add:'今の数を一個増やす'});

function increment(s,action){
  if(action==='reset'||action==='whole')return {...startCount(action==='whole'?'whole':s.mode),note:'新しい台帳を四個から始めます。'};
  const [worker,op]=action.split(':');
  if(s.finished.includes(worker))return {...s,note:labels[worker]+'は書き終えています。'};
  if(s.mode==='whole'&&s.owner&&s.owner!==worker){
    return {...s,blocked:true,note:labels[s.owner]+'が書き終えるまで待ちます。'};
  }
  if(op==='read'){
    return {...s,notes:{...s.notes,[worker]:s.count},owner:s.mode==='whole'?worker:null,
      note:labels[worker]+'が'+s.count+'と控えました。'};
  }
  if(op==='write'&&!Object.hasOwn(s.notes,worker))return {...s,note:'先に台帳の数を控えましょう。'};
  const count=(op==='add'?s.count:s.notes[worker])+1;
  return {...s,count,owner:null,finished:[...s.finished,worker],note:labels[worker]+'が台帳に'+count+'と書きました。'};
}

function readCount(s){
  return [['台帳',s.count+'個'],['東の控え',s.notes.east??'まだ読んでいない'],['西の控え',s.notes.west??'まだ読んでいない'],
    ['鍵',s.owner?labels[s.owner]+'が預かっている':'掛かっていない']];
}
const finished=(s,count)=>s.finished.length===2&&s.count===count;

const overlap={
  prompt:'最初の台帳は四個です。二人に先に数を控えてもらい、それぞれ控えの数に一個足して書きましょう。結果を記したら、今度は東が書き終わってから西が数を控える順で試します。',
  controls:{...readWrite,reset:'四個の台帳で試し直す'},
  start:()=>startCount('split'),send:increment,read:readCount,
  checks:{'二人とも4を控え、最後は5個':s=>finished(s,5),'一人ずつ控えて書き、最後は6個':s=>finished(s,6)},
};

const together={
  prompt:'今度は数を控える札を使いません。二人が一回ずつ、台帳にあるそのときの数を一個増やしてね。一人目のあとと二人目のあとを記しましょう。',
  controls:{...add,reset:'四個の台帳で試し直す'},
  start:()=>startCount('once'),send:increment,read:readCount,
  checks:{'一人目が足したあとを確かめる':s=>s.finished.length===1&&s.count===5,'二人目が足したあとを確かめる':s=>finished(s,6)},
};

const locked={
  prompt:'まず書くときだけ鍵を使います。二人が先に数を控え、二人とも書いて結果を記しましょう。次は読む前から鍵を預かる方法。東が控えたあと、西にも読んでもらいます。待った結果を記したら、東が書き終えて鍵を返し、西も控えて書きましょう。',
  controls:{...readWrite,whole:'読む前から鍵を使って試し直す',reset:'今の方法で四個から試し直す',late:'書くときだけ鍵を使って試し直す'},
  start:()=>startCount('late'),
  send:(s,action)=>action==='late'?{...startCount('late'),note:'書くときだけ鍵を預かる方法に戻しました。'}:increment(s,action),
  read:readCount,
  checks:{'書くときだけ鍵を使うと5個になる':s=>s.mode==='late'&&finished(s,5),
    '読む前から鍵を使うと西が待つ':s=>s.mode==='whole'&&s.blocked&&s.owner==='east',
    '二人とも書き、鍵が戻る':s=>s.mode==='whole'&&finished(s,6)&&!s.owner},
};

const modes={immediate:'鐘を聞いた人がその場で鍵を待つ',defer:'鐘だけ受けて、あとで台帳に書く',local:'鐘を止め、隣の机はそのまま使う',both:'隣の机にも同じ鍵を使う'};
const startSignal=mode=>({mode,count:4,arrived:false,waiting:false,mainDone:false,otherDone:false});
const bell={
  prompt:'東の受付が鍵を持って四個と控えたところに、もう一件届きます。鐘を聞いた人がその場で鍵を待つ場合と、書き込みを後に回す場合を試しましょう。隣の机からも書けるときは、鐘を止める場合と同じ鍵を使う場合を比べてね。',
  controls:{...modes,arrive:'もう一件の荷を届ける',finish:'東の受付が書き終える',post:'残り一件を台帳に書く'},
  start:()=>startSignal('immediate'),
  send(s,action){
    if(Object.hasOwn(modes,action))return {...startSignal(action),note:'東の受付が四個と控えたところに戻しました。'};
    if(action==='arrive'&&!s.arrived&&!s.mainDone){
      const {mode}=s;
      const notes={immediate:'鐘を聞いた人は、東の受付が持つ鍵を待っています。',defer:'鐘を聞いた人は、あとで書くよう頼みました。',
        local:'鐘は鳴りませんが、隣の机では一個を足して五個と書きました。',both:'隣の机では、東の受付が鍵を返すまで待ちます。'};
      return {...s,arrived:true,waiting:mode==='immediate',otherDone:mode==='local',count:s.count+Number(mode==='local'),note:notes[mode]};
    }
    if(action==='finish'&&s.arrived&&!s.mainDone){
      if(s.waiting)return {...s,note:'鐘への対応が終わらず、東の受付は鍵を返せません。'};
      return {...s,count:5,mainDone:true,note:s.otherDone?'東も控えに一個足して五個と書きました。隣の机で足した分が消えました。':'東の受付が五個と書いて鍵を返しました。'};
    }
    if(action==='post'&&s.mainDone&&!s.otherDone)return {...s,count:s.count+1,otherDone:true,note:'残り一件が今の数に一個を足しました。'};
    return {...s,note:'今どの机が使われているか、もう一件が届いたかを確かめましょう。'};
  },
  read:s=>[['台帳',s.count+'個'],['机の様子',s.waiting?'鍵を待ったまま':s.mainDone?'東の受付は終了':'東の受付が作業中'],
    ['もう一件',s.otherDone?'書き込み済み':s.arrived?'書き込み待ち':'まだ届いていない']],
  checks:{'鐘に応じた人も受付も待ったままになる':s=>s.waiting,
    '鐘の書き込みを後に回し、6個そろう':s=>s.mode==='defer'&&s.mainDone&&s.otherDone,
    '鐘を止めても隣の机で書けて、一個分が消える':s=>s.mode==='local'&&s.mainDone&&s.otherDone,
    '二つの机で同じ鍵を使い、6個そろう':s=>s.mode==='both'&&s.mainDone&&s.otherDone},
};

export const workshopLedgerCounts={
  'workshop-keep-both-ledger-increments':playEvents([overlap,together,locked,bell]),
};
