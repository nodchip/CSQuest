import {playEvents} from './workshop-measurements.js';

const names={red:'赤',blue:'青',green:'緑'};
const colors=Object.keys(names);
const describe=list=>list.map(color=>names[color]).join('、')||'なし';

const copyNotice={
  prompt:'帳面の数は1です。写し始めた後に係が帳面を2へ書き替えたら、写しにはいくつ残るかな。書き替えが済んでから写す場合とも比べよう。',
  controls:{open:'帳面を開いて数を写し始める',write:'別の係が帳面に2と書く',close:'写しを受け取って帳面を閉じる',reset:'書き替え前に戻る'},
  start:()=>({value:1,copy:null,read:null,atClose:null}),
  send(s,action){
    if(action==='reset')return copyNotice.start();
    if(action==='write')return {...s,value:2,note:'係が帳面に2と書き終えた。'};
    if(action==='open')return s.copy===null?{...s,copy:s.value,read:null,note:'帳面を開いた時の数を写している。'}:
      {...s,note:'先に開いていた帳面を閉じよう。'};
    if(s.copy===null)return {...s,note:'まだ帳面を開いていない。'};
    return {...s,read:s.copy,atClose:s.value,copy:null,note:'帳面を閉じ、写しを受け取った。'};
  },
  read:s=>[['帳面にある数',String(s.value)],['写した数',String(s.read??'写しを受け取っていない')],['今の様子',s.note??'帳面は閉じている。']],
  checks:{'書き替える前に写し始めて、書き替えの後で1の写しを受け取る':s=>s.atClose===2&&s.read===1,
    '書き替えた後に写し始めて、2の写しを受け取る':s=>s.value===2&&s.read===2},
};

const durations={red:3,blue:1,green:1};
const writing={
  prompt:'赤の清書は3刻、青と緑は1刻かかります。赤と青を別の机で始め、1刻待とう。その後、緑も始めて全部の札を仕上げよう。',
  controls:{red:'赤の札を清書し始める',blue:'青の札を清書し始める',green:'緑の札を清書し始める',wait:'1刻進める',reset:'清書を始める前に戻る'},
  start:()=>({time:0,active:{},done:[]}),
  send(s,action){
    if(action==='reset')return writing.start();
    if(action==='wait'){
      const time=s.time+1, ready=Object.keys(s.active).filter(color=>s.active[color]===time);
      const active=Object.fromEntries(Object.entries(s.active).filter(([,finish])=>finish>time));
      return {time,active,done:[...s.done,...ready],note:ready.length?describe(ready)+'の札が仕上がった。':Object.keys(active).length?'係は清書を続けている。':'清書中の札はない。'};
    }
    if(Object.hasOwn(s.active,action)||s.done.includes(action))return {...s,note:'その札はもう机に渡した。'};
    return {...s,active:{...s.active,[action]:s.time+durations[action]},note:names[action]+'の札を机に渡した。'};
  },
  read:s=>[['経過',s.time+'刻'],['清書中',describe(Object.keys(s.active))],['清書できた札',describe(s.done)],['今の様子',s.note??'まだ清書を始めていない。']],
  checks:{'赤の清書中に青ができた所を記す':s=>s.time===1&&s.done.join()==='blue'&&Object.hasOwn(s.active,'red'),
    '清書を重ねて、青、緑、赤の順に仕上げる':s=>s.time===3&&s.done.join()==='blue,green,red'},
};
const noticeboard={
  prompt:'三枚は赤、青、緑の順に工房へ届きました。仕上がった順で貼った掲示板を記録したら、一度はがし、届いた順に貼り直そう。',
  controls:{red:'赤の知らせを右端に貼る',blue:'青の知らせを右端に貼る',green:'緑の知らせを右端に貼る',reset:'知らせを全部はがす'},
  start:()=>({board:[]}),
  send(s,action){
    if(action==='reset')return noticeboard.start();
    if(s.board.includes(action))return {...s,note:'その知らせはすでに貼っている。'};
    return {board:[...s.board,action],note:names[action]+'の知らせを貼った。'};
  },
  read:s=>[['届いた順',describe(colors)],['掲示順',describe(s.board)],['今の様子',s.note??'掲示板は空。']],
  checks:{'青が先に並んだ掲示を記す':s=>s.board.join()==='blue,green,red',
    '届いた順に三枚を一度ずつ貼る':s=>s.board.join()===colors.join()},
};

const costs={red:8,blue:5,green:2};
const routeChoices=Object.fromEntries(colors.flatMap(color=>[[color+'East',names[color]+'を東の控えに加える・外す'],
  [color+'West',names[color]+'を西の控えに加える・外す']]));
const assignment={
  prompt:'東と西の控えに、数を調べる札の色を加えます。まず赤を両方に入れて照合しよう。その後、三枚を分けて、どの色も一つの控えだけに載るよう直そう。',
  controls:{...routeChoices,check:'両方の控えを照合する',reset:'控えを空に戻す'},
  start:()=>({east:[],west:[],checked:false}),
  send(s,action){
    if(action==='reset')return assignment.start();
    if(action==='check')return {...s,checked:true,note:'東と西の控えを照合した。'};
    const side=action.endsWith('East')?'east':'west', color=action.slice(0,-4);
    const cards=s[side];
    const removing=cards.includes(color);
    return {...s,[side]:removing?cards.filter(card=>card!==color):[...cards,color],checked:false,
      note:names[color]+'を控え'+(removing?'から外した。':'に加えた。')};
  },
  read:s=>{
    const repeated=s.east.filter(color=>s.west.includes(color));
    const missing=colors.filter(color=>!s.east.includes(color)&&!s.west.includes(color));
    return [['東の控え',describe(s.east)],['西の控え',describe(s.west)],
      ['重なった札',s.checked?describe(repeated):'未確認'],['受け持ちのない札',s.checked?describe(missing):'未確認'],
      ['照合',!s.checked?'まだ照合していない':repeated.length||missing.length?'控えを直す':'三枚とも一度ずつ']];
  },
  checks:{'赤が両方の控えにあることを確かめる':s=>s.checked&&s.east.includes('red')&&s.west.includes('red'),
    '東と西に分け、三枚とも一度ずつ載ることを確かめる':s=>s.checked&&s.east.length>0&&s.west.length>0&&
      s.east.length+s.west.length===3&&new Set([...s.east,...s.west]).size===3},
};
const subtotal=list=>list.reduce((sum,color)=>sum+costs[color],0);
const count={
  prompt:'西には赤の8と緑の2、東には青の5があります。西が赤だけを数えた時に小計を受け取ってみよう。数え忘れた色を加えて、もう一度照合しよう。',
  controls:{one:'西で赤の数を控える',east:'東で青の数を控える',add:'西で緑の数を控える',join:'札の控えと小計を照合する',reset:'数え始める前に戻る'},
  start:()=>({west:[],east:[],checked:false}),
  send(s,a){
    if(a==='reset')return count.start();
    if(a==='join')return {...s,checked:true,note:'数えた札を控えと照らし合わせた。'};
    const side=a==='east'?'east':'west', color=a==='east'?'blue':a==='one'?'red':'green';
    return {...s,[side]:[...new Set([...s[side],color])],checked:false,note:names[color]+'の数を控えた。'};
  },
  read:s=>{
    const missing=colors.filter(color=>!s.east.includes(color)&&!s.west.includes(color));
    return [['西の小計',String(subtotal(s.west))],['東の小計',String(subtotal(s.east))],['数えていない札',s.checked?describe(missing):'未確認'],
      ['合計',s.checked&&!missing.length?String(subtotal([...s.west,...s.east])):'まだ出せない']];
  },
  checks:{'緑を数える前に照合して、札が一枚欠けたことを確かめる':s=>s.checked&&s.east.length===1&&s.west.join()==='red',
    '緑も数えて照合し、三枚の合計を出す':s=>s.checked&&s.east.length===1&&s.west.length===2},
};
const publish={
  prompt:'東と西から、控えの照合が済んだとの返事を待ちます。西の返事だけで掲示しようとするとどうなるかな。東からも返事が来たら、合計を確定して掲示しよう。',
  controls:{west:'西が照合を終えたと知らせる',east:'東が照合を終えたと知らせる',decide:'帳場が合計を確定する',publish:'掲示板に合計を出す',reset:'返事を受け取る前に戻る'},
  start:()=>({west:false,east:false,decided:false,posted:false,blocked:false}),
  send(s,a){
    if(a==='reset')return publish.start();
    if(a==='east'||a==='west')return {...s,[a]:true,blocked:false,note:'照合したとの返事が届いた。'};
    const waiting=s.west?'東の返事を待つ。':'西の返事を待つ。';
    if(a==='decide')return s.west&&s.east?{...s,decided:true,note:'二つの返事を確認して合計を確定した。'}:{...s,note:waiting};
    if(s.decided)return {...s,posted:true,note:'掲示板に合計を書いた。'};
    return {...s,blocked:true,note:s.west&&s.east?'掲示する前に帳場で合計を確定しよう。':waiting};
  },
  read:s=>[['西の返事',s.west?'済み':'まだ'],['東の返事',s.east?'済み':'まだ'],
    ['掲示した合計',s.posted?String(subtotal(colors)):'まだ掲示していない'],['帳場',s.note??'返事を待っている。']],
  checks:{'西の返事だけでは掲示できないと確かめる':s=>s.west&&!s.east&&s.blocked,
    '東と西の返事を受け、合計を確定してから掲示する':s=>s.posted},
};
export const workshopNoticesAndTotalsExperiments={
  'workshop-keep-the-original-order-while-work-finishes-out-of-order':playEvents([copyNotice,writing,noticeboard]),
  'workshop-check-what-must-stay-true-before-publishing-the-total':playEvents([assignment,count,publish]),
};
