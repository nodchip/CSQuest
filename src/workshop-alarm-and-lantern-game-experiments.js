import {playEvents} from './workshop-measurements.js';
import {workshopCanvasPicture} from './workshop-observation-charts-experiments.js';

const alarmStart=()=>({hour:5,target:null,armed:false,sounding:false,power:true,note:''});
function alarmAction(state,action){
  if(action==='remove')return {...state,hour:null,power:false,sounding:false,note:'灯り石を抜くと、今の時刻が消えた。'};
  if(action==='replace')return {...state,power:true,note:'新しい灯り石を入れた。'};
  if(!state.power)return {...state,note:'灯り石を入れてから使おう。'};
  if(action==='clock')return {...state,hour:5,note:'港の大時計に合わせた。'};
  if(action==='six'||action==='seven'){
    return {...state,target:action==='six'?6:7,armed:true,sounding:false,note:'合図の時刻を決めた。'};
  }
  if(action==='stop')return state.sounding?{...state,sounding:false,armed:false,note:'鳴っていた合図を止めた。'}:state;
  if(state.hour===null)return {...state,note:'今の時刻を合わせるまで合図を待つ。'};
  const hour=(state.hour+1)%24;
  return {...state,hour,sounding:state.sounding||(state.armed&&hour===state.target),note:'一時間進めた。'};
}
function alarmView({hour,target,armed,power,sounding,note}){
  return [['時計',!power?'消えている':hour===null?'今の時刻を合わせてください':hour+'時'],
    ['合図の時刻',target===null?'決めていない':target+'時'],
    ['目覚まし',!power?'止まっている':hour===null?'時刻を合わせるまで止まっている':sounding?'鳴っている':armed?'合図を待っている':'鳴っていない'],['したこと',note]];
}
const normal={
  prompt:'船は七時に出ます。旅人は支度のために六時に起きたいそうです。五時の時計で合図の時刻を決め、六時に鳴るか、旅人の手で止められるか試そう。',
  controls:{six:'合図を六時に合わせる',seven:'合図を七時に合わせる',tick:'一時間進める',stop:'鳴っている合図を止める'},
  start:alarmStart,send:alarmAction,read:alarmView,
  checks:{'合図を六時に決めて記す':s=>s.hour===5&&s.target===6,
    '六時に鳴るところを記す':s=>s.hour===6&&s.sounding,
    '旅人が止めたところを記す':s=>s.note==='鳴っていた合図を止めた。'},
};
const recovery={
  prompt:'灯り石を取り替えると、合図の設定は帳面に残りますが、今の時刻は消えます。入れ直したあと、港の大時計に合わせる前と後の違いを確かめよう。',
  controls:{remove:'灯り石を抜く',replace:'新しい灯り石を入れる',tick:'一時間進める',clock:'港の大時計の五時に合わせる'},
  start:()=>({...alarmStart(),target:6,armed:true}),send:alarmAction,read:alarmView,
  checks:{'石を入れ直し、合図の時刻だけが残ったところを記す':s=>s.power&&s.hour===null&&s.target===6,
    '今の時刻が分からないと合図を待つところを記す':s=>s.note==='今の時刻を合わせるまで合図を待つ。',
    '大時計に合わせ、六時に鳴るところを記す':s=>s.hour===6&&s.sounding},
};

const boards={hall:'広間の絵板',pocket:'手のひらの板',mirror:'離れた広間をつなぐ鏡'};
const platforms={
  prompt:'祭りの遊びでは、左の札を右へ、右の札を左へ一つずつ動かし、真ん中で合わせます。手のひらの板では一人が両方を動かせます。鏡では隣の広間で右の札を動かすので、知らせが届くまで待ってね。',
  controls:{hall:'広間の絵板で遊ぶ',pocket:'手のひらの板で遊ぶ',mirror:'離れた広間をつなぐ鏡で遊ぶ',
    left:'左の札を一つ進める',right:'右の札を一つ進める',wait:'届くまで一拍待つ'},
  start:()=>({board:null,left:0,right:2,remaining:0,note:''}),
  send(state,action){
    if(Object.hasOwn(boards,action))return {...platforms.start(),board:action,note:boards[action]+'で遊び始めた。'};
    const {board,remaining}=state;
    if(!board)return {...state,note:'使う板を選ぼう。'};
    if(action==='left')return {...state,left:1,note:board==='pocket'?'手のひらの板を押した。':'左の取っ手を動かした。'};
    if(action==='wait'){
      if(!remaining)return {...state,note:'待っている知らせはない。'};
      return {...state,remaining:remaining-1,right:remaining===1?1:2,note:remaining===1?'離れた広間から知らせが届いた。':'知らせはまだ届かない。'};
    }
    if(board==='mirror'){
      if(remaining||state.right===1)return state;
      return {...state,remaining:2,note:'隣の広間が札を動かした。こちらにはまだ届かない。'};
    }
    return {...state,right:1,note:board==='pocket'?'同じ人が右の札も動かした。':'隣の人が右の取っ手を動かした。'};
  },
  read({board,left,right,remaining,note}){
    const positions=['左','中央','右'];
    return [['使っている板',boards[board]??'選んでいない'],
      ['札の位置',positions[left]+'・'+positions[right]],['二枚の札',left===right?'中央でそろった':remaining?'遠くからの知らせを待っている':'まだそろっていない'],['したこと',note]];
  },
  draw:({left,right})=>workshopCanvasPicture('左の札と右の札がある位置',ctx=>{
    ctx.strokeStyle='#594b35';ctx.strokeRect(42,57,236,56);
    for(const x of [121,199]){ctx.beginPath();ctx.moveTo(x,57);ctx.lineTo(x,113);ctx.stroke();}
    ctx.fillStyle='#594b35';
    for(const [i,label] of ['左','中央','右'].entries())ctx.fillText(label,76+i*78,143);
    ctx.fillStyle='#a35328';ctx.fillText('左の札',57+left*78,78);
    ctx.fillStyle='#244b46';ctx.fillText('右の札',57+right*78,101);
  }),
  checks:{
    '広間で二人がそろえた札を記す':s=>s.board==='hall'&&s.left===s.right,
    '手のひらの板でそろえた札を記す':s=>s.board==='pocket'&&s.left===s.right,
    '鏡へ知らせが届く前を記す':s=>s.board==='mirror'&&s.remaining===2,
    '鏡で二枚がそろったところを記す':s=>s.board==='mirror'&&s.left===s.right,
  },
};

const travel={
  prompt:'祭りからの帰り道でも遊びます。持ち歩く板には灯り石の力が三目盛り残っています。絵の飾りを変え、光の道が途切れたときも札を合わせられるか試そう。',
  controls:{full:'細かな飾りを描く',plain:'印だけを描く',cut:'光の道を切る',shared:'鏡を使って遊ぶ',solo:'板だけで遊ぶ'},
  start:()=>({cost:4,connected:true,mode:null,spent:null,done:false,note:''}),
  send(state,action){
    if(action==='cut')return {...state,connected:false,done:false,note:'光の道が切れた。'};
    if(action==='full'||action==='plain')return {...state,cost:action==='full'?4:2,done:false,note:'板に描く絵を替えた。'};
    const {cost,connected}=state,needsSignal=action==='shared';
    const done=(!needsSignal||connected)&&cost<=3;
    return {...state,mode:action,done,spent:cost,note:needsSignal&&!connected?'鏡へ知らせが渡らない':
      !done?'飾りを描く力が足りず、途中で消えた':'二枚の札を中央でそろえた'};
  },
  read:({cost,connected,spent,note})=>[['光の道',connected?'つながっている':'切れている'],['絵の飾り',cost===4?'細かな飾り':'印だけ'],
    ['最後に試した絵に要る力',spent===null?'まだ試していない':spent+'目盛り'],['したこと',note]],
  checks:{
    '細かな飾りでは石の力が足りないことを記す':s=>s.note==='飾りを描く力が足りず、途中で消えた',
    '鏡で知らせが渡らないところを記す':s=>s.note==='鏡へ知らせが渡らない',
    '光の道がなくても、印だけで遊べたところを記す':s=>s.mode==='solo'&&!s.connected&&s.spent===2&&s.done,
  },
};

export const workshopAlarmAndLanternGameExperiments={
  'workshop-design-a-portable-alarm-from-traveler-needs-clock-state-and-recovery-tests':playEvents([normal,recovery]),
  'workshop-compare-early-television-games-portable-devices-and-shared-virtual-spaces':playEvents([platforms,travel]),
};
