import {createInterruptTrial,interruptStep} from './interrupt.js';
import {changingConditions,measurement,playEvents} from './workshop-measurements.js';

const startTimer=()=>({long:0,short:0,ringing:false,saved:null});
const timer={
  prompt:'長い仕事を一手ずつ進めましょう。二刻で鐘が鳴ったら、台番に今の場所を控えてもらい、短い仕事を先に済ませます。そのあと長い仕事へ戻り、何手目から進めたか記しましょう。',
  controls:{tick:'長い仕事を一手進める',swap:'今の場所を控え、短い仕事を通す',resume:'長い仕事へ戻って一手進める',reset:'時計を巻き戻す'},
  start:startTimer,
  send(s,action){
    if(action==='reset')return {...startTimer(),note:'最初の一手から試し直せます。'};
    if(action==='tick'&&s.long<2){
      const long=s.long+1;
      return {...s,long,ringing:long===2,note:long===2?'鐘が鳴りました。台番は交代できます。':'長い仕事が一手進みました。'};
    }
    if(action==='swap'&&s.ringing){
      return {...s,ringing:false,saved:s.long,short:1,note:'台番が長い仕事の場所を控え、短い仕事を済ませました。'};
    }
    if(action==='resume'&&s.saved!==null&&s.long===s.saved){
      return {...s,long:s.saved+1,note:'控えを見て、長い仕事の続きに戻りました。'};
    }
    return {...s,note:'今の台と鐘の様子を確かめましょう。'};
  },
  read:s=>[['長い仕事',s.long+'手'],['短い仕事',s.short+'手'],
    ['次の作業',s.long===3?'長い仕事を再開済み':s.saved!==null?'長い仕事の続き':s.ringing?'台番の交代待ち':'長い仕事を進める']],
  checks:{'鐘のあとに短い仕事を通す':s=>s.short===1&&s.long===2,'控えた場所から長い仕事を再開する':s=>s.long===3},
};

const waiting={
  prompt:'宝石が磨けるまで三刻です。まず毎刻見に行き、宝石を受け取って結果を記しましょう。次は鐘を待つ間に包み紙を折って、受け取ったときの枚数を比べましょう。',
  controls:{poll:'磨き石の様子を見る',work:'包み紙を一枚折る',service:'宝石を受け取る',bell:'鐘を待つ方法でやり直す',reset:'毎刻見に行く方法でやり直す'},
  start:()=>createInterruptTrial('poll'),
  send(s,action){
    if(action==='bell'||action==='reset'){
      return {...createInterruptTrial(action==='bell'?'interrupt':'poll'),note:'磨き石を動かし直しました。'};
    }
    if(s.done)return {...s,note:'宝石は受け取り済みです。'};
    const next=interruptStep(s,action);
    const note=next.done?'宝石を受け取りました。':next.time===3?'宝石が磨けました。受け取りましょう。':
      next.time===s.time?'今の待ち方では、この作業はできません。':action==='poll'?'磨き石はまだ動いています。':'包み紙を一枚折りました。';
    return {...next,note};
  },
  read:s=>[['確認',s.history.filter(action=>action==='poll').length+'回'],['包み紙',s.work+'枚'],
    ['宝石',s.done?'受け取り済み':s.time===3?'磨き上がり':'磨いている途中']],
  checks:{'毎刻見に行って宝石を受け取る':s=>s.mode==='poll'&&s.done,'三枚折ってから宝石を受け取る':s=>s.mode==='interrupt'&&s.done},
};

const startHandler=()=>({step:0,returned:false});
const handler={
  prompt:'包み係は宝石が磨けるのを待っています。鐘が鳴った直後に鐘の対応を切り上げると、包み係がどうなるか記しましょう。次は、どの道具からの鐘かを確かめ、返事を送り、包み係を呼んでから台に戻りましょう。',
  controls:{identify:'どの道具が鳴らしたか確かめる',acknowledge:'磨き石へ返事を送る',wake:'包み係を呼ぶ',finish:'鐘の対応を切り上げる',reset:'鐘が鳴ったところから試し直す'},
  start:startHandler,
  send(s,action){
    if(action==='reset')return {...startHandler(),note:'磨き石の鐘が鳴りました。'};
    if(action==='finish')return {...s,returned:true,note:s.step===3?'包み係が出番待ちに加わり、台は中断前の仕事に戻りました。':'中断前の仕事に戻りました。包み係はまだ知らせを受けていません。'};
    const actions=['identify','acknowledge','wake'];
    if(action!==actions[s.step])return {...s,note:'鳴らした道具を確かめ、返事を送ってから包み係を呼びます。'};
    const notices=['磨き石の鐘だと分かりました。','磨き石へ返事を送りました。','包み係が出番待ちに加わりました。'];
    return {step:s.step+1,returned:false,note:notices[s.step]};
  },
  read:s=>[['宝石を包む係',s.step===3?'出番待ち':'待機中'],['作業台',s.returned?'中断前の仕事':'鐘の対応中']],
  checks:{'包み係に知らせず戻った結果':s=>s.returned&&s.step===0,'包み係に知らせてから戻った結果':s=>s.returned&&s.step===3},
};

const events=playEvents([timer,waiting,handler]);
const timings=changingConditions([
  measurement('二十刻の間に、宝石が一個磨ける日と、二刻に一個ずつ十個磨ける日を比べましょう。忙しい日は一個ずつ鐘を鳴らすほか、二個そろうまで待つ方法と、毎刻見に行く方法も試しましょう。',
    [['load','宝石の数',{'1':'一個','10':'十個'}],
      ['mode','知らせ方',{single:'一個ずつ鐘を鳴らす',batch:'二個ずつ鐘を鳴らす',poll:'毎刻見に行く'}]],
    ({load,mode})=>{
      const stones=Number(load);
      const size=mode==='batch'?2:1;
      const notifications=mode==='poll'?0:Math.ceil(stones/size);
      const delay=mode==='batch'&&stones>1?20/stones:0;
      return [['対応',(mode==='poll'?20:2*notifications)+'刻'],['鐘',notifications+'回'],['まとめるための最長の待ち',delay+'刻']];
    },[{load:1,mode:'single'},...['single','batch','poll'].map(mode=>({load:10,mode}))]),
]);

const at=stage=>stage===3?timings:events;
const pos=stage=>stage===3?0:stage;
export const workshopBell={
  'workshop-let-the-bell-return-the-work':{
    prompts:[...events.prompts,...timings.prompts],
    start:stage=>at(stage).start(pos(stage)),
    controls:stage=>at(stage).controls(pos(stage)),
    apply:(s,a,stage)=>at(stage).apply(s,a,pos(stage)),
    view:(s,stage)=>at(stage).view(s,pos(stage)),
    complete:(stage,s)=>at(stage).complete(pos(stage),s),
    pending:(stage,s)=>at(stage).pending(pos(stage),s),
  },
};
