import {lifecycleReplay,lifecycleSequence} from './thread-lifecycle.js';
import {playEvents} from './workshop-measurements.js';

const handoff={
  prompt:'見習いに札を渡して作業台へ通しましょう。台帳待ちになったら、到着前に廊下で鐘だけが鳴ったときの様子を記します。次に本物の台帳を届け、台が空くのを待たせてから仕上げまで進めてね。',
  controls:{ready:'準備の札を渡す',work:'見習いを台へ通す',pause:'台帳の到着を待つ',bell:'廊下で鐘だけを鳴らす',deliver:'台帳を届ける',take:'台を空けて見習いに渡す',finish:'注文を仕上げる',reset:'見習いの準備前に戻す'},
  start:()=>({phase:'prepare',bell:false}),
  send(s,a){
    if(a==='reset')return {phase:'prepare',bell:false,note:'準備前の見習いに戻しました。'};
    if(a==='bell'&&s.phase==='waiting')return {...s,bell:true,note:'鐘は鳴りましたが、台帳は届いていません。'};
    const next={
      prepare:['ready','ready','準備ができました。台が空くのを待ちます。'],
      ready:['work','working','見習いが台を使い始めました。'],
      working:['pause','waiting','台帳を待つので台を譲りました。'],
      waiting:['deliver','available','台帳が届きました。台を使っている係が終わるのを待ちます。'],
      available:['take','resumed','台が空き、見習いが続きへ戻りました。'],
      resumed:['finish','done','見習いが注文を仕上げました。'],
    }[s.phase];
    return next?.[0]===a?{...s,phase:next[1],note:next[2]}:{...s,note:'今の見習いと作業台の様子を確かめましょう。'};
  },
  read:s=>[['見習い',({prepare:'準備前',ready:'準備済み',working:'作業中',waiting:'台帳待ち',available:'台の順番待ち',resumed:'続きの作業中',done:'作業済み'})[s.phase]],
    ['作業台',['waiting','available'].includes(s.phase)?'別の係が使用中':['working','resumed'].includes(s.phase)?'見習いが使用中':'空いている']],
  checks:{'鐘だけでは台帳を待ったまま':s=>s.phase==='waiting'&&s.bell,'台帳が届いても台を待つ':s=>s.phase==='available','仕上げが終わる':s=>s.phase==='done'},
};

const workStart=()=>({east:0,west:0,parts:4});
const work={
  prompt:'東の見習いは三手、西の見習いは一手の仕事をしています。一手ごとに同じ束から留め具を一個使います。東を二手、西を一手、東の続きの順に進め、そのたびに手数と束の残りを見ましょう。',
  controls:{east:'東の見習いを一手進める',west:'西の見習いを一手進める',reset:'仕事と留め具を最初に戻す'},
  start:workStart,
  send(s,a){
    if(a==='reset')return {...workStart(),note:'留め具四個の束を置き直しました。'};
    if(s[a]>=(a==='east'?3:1))return {...s,note:'その見習いの仕事は終わっています。'};
    return {...s,[a]:s[a]+1,parts:s.parts-1,note:'その見習いの続きから一手進み、共用の束が一個減りました。'};
  },
  read:s=>[['東の作業',s.east+'手'],['西の作業',s.west+'手'],['共用の留め具束',s.parts+'個']],
  checks:{'東が二手進み、西は始めていない':s=>s.east===2&&s.west===0,'西が一手進み、束は一個':s=>s.parts===1&&s.west===1,
    '東の続きが終わり束が空く':s=>s.parts===0},
};

const timedStart=()=>({phase:'ready',timed:false,result:null,usedAgain:false});
const timed={
  prompt:'見習いを台帳待ちまで進め、砂時計の一刻だけ待ちましょう。砂が落ちきっても留め具の数を受け取れないことを記します。その後は台帳を渡し、見習いが終わってから結果を受け取ります。使い切った仕事を頼む札をもう一度出したときの返事も見ましょう。',
  controls:{start:'仕事を頼む札を出して見習いに頼む',wait:'砂時計で一刻だけ待つ',deliver:'台帳を渡す',finish:'見習いが留め具を数え終わる',reset:'新しい仕事を頼む札で始める'},
  start:timedStart,
  send(s,a){
    if(a==='reset')return {...timedStart(),note:'新しい仕事を頼む札を用意しました。'};
    if(a==='start'&&s.phase==='ready')return {...s,phase:'waiting',note:'見習いが台帳の到着を待っています。'};
    if(a==='start'&&s.phase==='done')return {...s,usedAgain:true,note:'その仕事を頼む札はもう使いました。別の札を用意しましょう。'};
    if(a==='wait'&&s.phase==='waiting')return {...s,timed:true,note:'一刻が過ぎました。見習いの仕事はまだ終わっていません。'};
    if(a==='deliver'&&s.phase==='waiting')return {...s,phase:'counting',note:'見習いが台帳を受け取り、留め具を数え始めました。'};
    if(a==='finish'&&s.phase==='counting')return {...s,phase:'done',note:'見習いが六個と数え、仕事を終えました。'};
    if(a==='wait'&&s.phase==='done')return {...s,result:6,note:'見習いの仕事は終わっていたので、すぐ結果を受け取りました。'};
    return {...s,note:'見習いの仕事が始まったか、終わったか確かめましょう。'};
  },
  read:s=>[['見習い',({ready:'始める前',waiting:'台帳待ち',counting:'数えている',done:'数え終えた'})[s.phase]],
    ['留め具の結果',s.result===null?'まだ受け取れない':s.result+'個'],['仕事を頼む札',s.usedAgain?'使用済みで出し直せない':s.phase==='ready'?'未使用':'使用済み']],
  checks:{'一刻が過ぎても見習いは終わっていない':s=>s.timed&&s.phase==='waiting',
    '終了後は待たずに結果を受け取れる':s=>s.result===6,'同じ札で始め直せない':s=>s.usedAgain},
};

const methods={early:'今から終わりを待つ方式',late:'終わってから結果を受け取る方式',detached:'終わったら片づけを任せる方式'};
const join={
  prompt:'今度は別の棚の留め具を数えてもらいます。三枚の札で比べましょう。親方が仕事の終わりを待つ場合、見習いが終わってから親方が結果を受け取る場合、見習いに片づけを任せる場合です。親方が待つ途中の様子と、それぞれが終わったときの片づけを記してね。',
  controls:{...methods,create:'見習いに数える仕事を頼む',join:'親方が終わりを待つ',finish:'見習いが数え終わる',detach:'終わったら見習いが片づけるよう頼む',inspect:'親方が結果を受け取れるか確かめる'},
  start:()=>({method:'early',history:[]}),
  send(s,a){
    if(Object.hasOwn(methods,a))return {method:a,history:[],note:'新しい注文札を用意しました。'};
    if(lifecycleSequence(s.method)[s.history.length]!==a)return {...s,note:'札に書いてある順に進めましょう。'};
    const notes={create:'見習いが作業を始めました。',join:'親方が見習いの札を確かめました。',finish:'見習いが数え終わりました。',
      detach:'見習いが終わったら片づけることにしました。',inspect:'親方が結果を受け取る約束はありません。'};
    return {...s,history:[...s.history,a],note:notes[a]};
  },
  read:s=>{
    const state=lifecycleReplay(s.method,s.history);
    return [['親方',state.parent==='終了待ち'?'見習いの終了待ち':'別の作業ができる'],
      ['見習い',state.child==='未作成'?'仕事を頼む前':state.child==='終了'?'数え終えた':'作業中'],
      ['作業札',state.record==='解放済み'?'片づけ済み':state.record==='保持中'?'預かっている':'まだない'],
      ['親方の受取り',state.result!==null?state.result+'個':state.inspection?'受け取らない':'まだ受け取っていない']];
  },
  checks:{'親方が見習いの終了を待つ':s=>s.method==='early'&&s.history.length===2,
    '待っていた親方が受け取る':s=>s.method==='early'&&s.history.length===3,
    '終わってから親方が受け取る':s=>s.method==='late'&&s.history.length===3,
    '片づけを任せ、親方は受け取らない':s=>s.method==='detached'&&s.history.length===4},
};

export const workshopApprenticeWork={
  'workshop-wait-for-the-apprentice-to-finish':playEvents([handoff,work,timed,join]),
};
