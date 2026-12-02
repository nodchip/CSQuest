import {playEvents} from './workshop-measurements.js';

const fair={
  prompt:'同じ広場で三つの遊びを試します。歩いて手がかりを見つけ、道具番として選んだ約束を守り、最後に灯り石を二つの置き場へ配ろう。',
  controls:{explore:'広場を見て回る',role:'道具番を引き受ける',plan:'灯り石を配る係になる',
    search:'橋の下を調べる',promise:'見張りに手伝うと約束する',west:'西の入口に石を置く',east:'東の舞台に石を置く',
    gather:'置いた石を手元に戻す'},
  start:()=>({phase:null,clue:false,friend:false,west:0,east:0,note:''}),
  send(state,action){
    switch(action){
      case 'explore':
      case 'role':
      case 'plan':return {...state,phase:action,note:'遊び方を替えた。'};
      case 'search':return state.phase==='explore'?{...state,clue:true,note:'橋の下で隠し通路を見つけた。'}:{...state,note:'広場を見て回る遊びで橋を調べよう。'};
      case 'promise':return state.phase==='role'?{...state,friend:true,note:'見張りと約束し、広場に仲間が増えた。'}:{...state,note:'道具番を引き受けると、見張りに話せる。'};
      case 'gather':return {...state,west:0,east:0,note:'置いた石を手元に集めた。'};
      case 'west':
      case 'east':
        if(state.phase!=='plan')return {...state,note:'灯り石を配る係になろう。'};
        if(state.west+state.east>=2)return {...state,note:'もう配れる石がない。'};
        return {...state,[action]:state[action]+1,note:'灯り石を一つ置いた。'};
    }
  },
  read:({phase,clue,friend,west,east,note})=>[
    ['いまの遊び',{explore:'手がかりを探す',role:'道具番として約束する',plan:'限られた石を配る'}[phase]??'選んでいない'],
    ['橋の下',clue?'隠し通路を見つけた':'まだ調べていない'],['見張り',friend?'広場の仲間になった':'まだ話していない'],
    ['手元の灯り石',2-west-east+'個'],['入口と舞台',west+'個・'+east+'個'],['したこと',note]],
  checks:{
    '歩いて手がかりを見つけたところを記す':s=>s.clue,
    '道具番として仲間が増えたところを記す':s=>s.friend,
    '石を二つの置き場に配ったところを記す':s=>s.west===1&&s.east===1,
  },
};

const guide={
  prompt:'広場を見て回った人に、次は石を配ってもらいます。砂時計を返してから二拍で配り終える約束です。案内が間に合わないとどうなるかを試し、先に案内を読んで練習できるようにしよう。',
  controls:{rush:'案内を出さず砂時計を返す',sign:'始める前に目的と期限の札を置く',practice:'砂時計を返さず練習する',
    begin:'本番の砂時計を返す',west:'入口に石を置く',east:'舞台に石を置く',wait:'迷って一拍待つ'},
  start:()=>({sign:false,trained:false,ticks:null,left:false,right:false,note:''}),
  send(state,action){
    if(action==='rush')return {...guide.start(),ticks:0,note:'手順を聞く前に砂時計が動き始めた。'};
    if(action==='sign')return {...guide.start(),sign:true,note:'入口と舞台に一つずつ、始めてから二拍以内と札に書いた。'};
    if(action==='practice')return state.sign&&state.ticks===null?
      {...state,trained:true,note:'砂時計を返す前に置き方を練習した。'}:{...state,note:'砂時計を返す前に、案内を読んで練習しよう。'};
    if(action==='begin')return {...state,ticks:0,left:false,right:false,note:'本番の砂時計を返した。'};
    if(state.ticks===null||state.ticks>=2)return state;
    const ticks=state.ticks+1,left=state.left||action==='west',right=state.right||action==='east';
    const note=left&&right?'二拍以内に二か所へ置けた。':ticks===2?'二か所に置く前に砂が落ち切った。':'まだ石を置ける。';
    return {...state,ticks,left,right,note};
  },
  read:({sign,trained,ticks,left,right,note})=>[['入口の札',sign?'入口と舞台に一つずつ。砂時計を返してから二拍以内。':'案内がない'],
    ['練習',trained?'砂時計を返す前に練習した':'まだ練習していない'],
    ['砂時計',ticks===null?'まだ返していない':ticks+'拍経過'],['灯り石',(left?'入口':'—')+'・'+(right?'舞台':'—')],['したこと',note]],
  checks:{
    '案内のないまま砂が落ち切ったところを記す':s=>!s.sign&&s.ticks===2&&!(s.left&&s.right),
    '案内を見て、砂時計を返さず練習したことを記す':s=>s.sign&&s.trained&&s.ticks===null,
    '同じ二拍で二か所に置けたところを記す':s=>s.sign&&s.trained&&s.left&&s.right,
  },
};

const trialControls={light:'灯りに火を入れる',leave:'休むため入口に戻ろうとする',resume:'入口から遊びを続ける',reset:'最初から試す'};
function rehearsalStart(status=false,exit=false){
  return {status,exit,lights:0,moves:3,away:false,note:''};
}
function rehearse(state,action){
  switch(action){
    case 'reset':return rehearsalStart(state.status,state.exit);
    case 'rebuild':return rehearsalStart();
    case 'status':return {...state,status:true,note:'灯りと残りの手数を札に書くことにした。'};
    case 'exit':return {...state,exit:true,note:'入口へ戻る取っ手を付けた。'};
    case 'light':
      if(state.away)return {...state,note:'入口から遊びに戻ってから点けよう。'};
      if(!state.moves||state.lights>=2)return {...state,note:'今回の灯りの遊びは終わった。'};
      return {...state,lights:state.lights+1,moves:state.moves-1,note:state.status?'灯りが一つ点いたと札に出た。':'音はしたが、札には何も出ない。'};
    case 'leave':
      if(!state.exit)return {...state,note:'入口へ戻る取っ手が見つからない。'};
      return {...state,away:true,note:'灯りと手数を残したまま入口へ戻った。'};
    case 'resume':
      return state.away?{...state,away:false,note:'残した場所から遊びを続けた。'}:{...state,note:'まだ遊び場にいる。'};
  }
}
function rehearsalView({status,lights,moves,away,note}){
  return [['今いる所',away?'入口':'灯りの遊び場'],
    ['試し台に出た札',status?'灯り '+lights+'つ・残り '+moves+'手':'灯りと手数の表示がない'],['試した結果',note]];
}
const inspect={
  prompt:'初めて遊ぶつもりで、試し台の灯りを一つ点けてください。灯りや残り手数が分かるか、休みたいときに入口へ戻れるか、二つの用事を試そう。',
  controls:trialControls,start:()=>rehearsalStart(),send:rehearse,read:rehearsalView,
  checks:{
    '火を入れても灯りと手数が分からないところを記す':s=>s.note==='音はしたが、札には何も出ない。',
    '途中で入口へ戻れないところを記す':s=>s.lights===1&&s.note==='入口へ戻る取っ手が見つからない。',
  },
};
const rerun={
  prompt:'試し台に、灯りと手数を示す札と、入口へ戻る取っ手を付けられます。札だけ付けた場合も試し、両方を用意してから、灯りを点けて休み、戻って二つ目を点けよう。',
  controls:{status:'灯りと残り手数を知らせる札を付ける',exit:'入口へ戻る取っ手を付ける',
    ...trialControls,rebuild:'札と取っ手を外して組み直す'},
  start:()=>rehearsalStart(),send:rehearse,read:rehearsalView,
  checks:{
    '札だけ付けて灯りが分かり、戻れないところを記す':s=>s.status&&!s.exit&&s.lights===1&&s.note==='入口へ戻る取っ手が見つからない。',
    '一つ点けたまま入口に戻れたところを記す':s=>s.status&&s.away&&s.lights===1,
    '戻って二つ目を点けられたところを記す':s=>s.status&&s.exit&&!s.away&&s.lights===2&&s.moves===1,
  },
};

export const workshopFestivalRulesAndRehearsalExperiments={
  'workshop-classify-game-genres-by-their-dominant-actions-and-player-goals':playEvents([fair,guide]),
  'workshop-find-and-retest-usability-problems-in-an-original-lantern-game':playEvents([inspect,rerun]),
};
