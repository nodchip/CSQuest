import {changingConditions,measurement,playEvents} from './workshop-measurements.js';

const scenes=playEvents([
  {
    prompt:'作業台は一台で、同じ拍に使えるのは一つの道具です。最初に帳面の道具へ一拍を渡して記録し、次の一拍を注文の道具へ渡そう。',
    controls:{oil:'帳面の道具に一拍渡す',order:'注文の道具に一拍渡す',reset:'作業台を空ける'},
    start:()=>({oil:0,order:0}),
    send(state,action){
      if(action==='reset')return {oil:0,order:0,note:'作業台を空け、最初の拍に戻った。'};
      return {...state,[action]:state[action]+1,note:'道具を一拍動かした。'};
    },
    read:s=>[['帳面の道具',s.oil+'拍'],['注文の道具',s.order+'拍'],['経過',s.oil+s.order+'拍']],
    checks:{'帳面の道具が一拍使う':s=>s.oil===1,'注文の道具も一拍使う':s=>s.order===1},
  },
  {
    prompt:'注文の道具は、窓口から札を受け取ってから返事を書きます。先に返事を書こうとした場合と、注文札が届いた場合を試そう。',
    controls:{hand:'窓口から注文札を届ける',write:'注文の道具に返事を書かせる'},
    start:()=>({incoming:false,replied:false,early:false}),
    send(s,action){
      if(action==='hand')return {...s,incoming:true,note:'注文札が道具に届いた。'};
      if(!s.incoming)return {...s,early:true,note:'先に注文札を窓口へ届けよう'};
      return {...s,replied:true,note:'注文の道具が返事を書いた。'};
    },
    read:s=>[['受け取った札',s.incoming?'油の注文':'なし'],['返事の札',s.replied?'受け取りました':'まだない'],['係からの知らせ',s.note??'窓口で待っている']],
    checks:{'入力なしで返事を頼む':s=>s.early,'札を届けてから返事を作る':s=>s.replied},
  },
  {
    prompt:'帳面の道具を出すと、手元の控えに油の数4を置きます。棚へしまわず片づけた場合と、棚へしまってから片づけた場合を、注文の道具で読んで比べよう。',
    controls:{start:'帳面の道具を出し、手元に4を置く',save:'控えを棚の帳面に書く',stop:'帳面の道具を片づける',
      read:'注文の道具で棚を読む',reset:'棚の帳面を空けて初めに戻す'},
    start:()=>({working:null,shelf:null,read:false,seen:'まだ読んでいない',stopped:false}),
    send(s,action){
      if(action==='reset')return {working:null,shelf:null,read:false,seen:'まだ読んでいない',stopped:false,note:'初めに戻った。'};
      if(action==='start')return {...s,working:4,read:false,stopped:false,note:'帳面の道具を出した。'};
      if(action==='save')return s.working===null?{...s,note:'帳面の道具を出してから書こう。'}:
        {...s,shelf:s.working,read:false,note:'棚の帳面に書いた。'};
      if(action==='stop')return {...s,working:null,read:false,stopped:s.working!==null||s.stopped,note:'手元の控えを片づけた。'};
      return {...s,read:true,seen:s.shelf??'記録なし',note:'注文の道具で棚の帳面を読んだ。'};
    },
    read:s=>[['帳面の道具の控え',s.working??'なし'],['棚の帳面',s.shelf??'記録なし'],
      ['注文の道具が読んだ数',s.read?s.seen:'まだ読んでいない'],['係からの知らせ',s.note??'まだ始めていない']],
    checks:{'棚に書く前に片づけ、別の道具で読む':s=>s.stopped&&s.read&&s.shelf===null,
      '棚に書いてから片づけ、別の道具で4を読む':s=>s.stopped&&s.read&&s.seen===4},
  },
]);
const desk=changingConditions([
  measurement('二つの棚には、同じ油の帳面をしまってあります。同じ窓口で両方を読み、通し札のない道具からも窓口へ頼んでみよう。',
    [['shelf','棚',{first:'引き出しの棚',second:'扉つきの棚'}],['permit','通し札',{allow:'札がある',deny:'札がない'}]],
    ({shelf,permit})=>[['開けようとした棚',shelf==='first'?'引き出しの棚':'扉つきの棚'],
      ['窓口の返事',permit==='allow'?'帳面を開けた':'帳面を開けない'],['帳面にある数',permit==='allow'?4:'読めない']],
    [{shelf:'first',permit:'allow'},{shelf:'second',permit:'allow'},{permit:'deny'}]),
]);
const at=stage=>stage===3?desk:scenes;
const index=stage=>stage===3?0:stage;
export const workshopSharedMachine={
  'workshop-an-operating-system-between-tools':{
    prompts:[...scenes.prompts,desk.prompts[0]],
    start:stage=>at(stage).start(index(stage)),controls:stage=>at(stage).controls(index(stage)),
    apply:(state,action,stage)=>at(stage).apply(state,action,index(stage)),view:(state,stage)=>at(stage).view(state,index(stage)),
    complete:(stage,state)=>at(stage).complete(index(stage),state),pending:(stage,state)=>at(stage).pending(index(stage),state),
  },
};
