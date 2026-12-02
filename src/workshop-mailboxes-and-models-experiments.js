import {playEvents} from './workshop-measurements.js';

const asks={question:true};
const parcels={west:{add:3},east:{add:10}};
const names={west:'西',east:'東'};
function mailStart(queues={west:[],east:[]}){
  return {values:{west:9,east:0},queues,replies:[],last:null,note:''};
}
function enqueue(state,name,card){
  return {...state,queues:{...state.queues,[name]:[...state.queues[name],card]},last:null,
    note:names[name]+'の受け箱に'+(card.question?'照会':'荷'+card.add+'の札')+'を入れた。'};
}
function serve(state,name){
  const [card,...waiting]=state.queues[name];
  if(!card)return {...state,last:null,note:names[name]+'の受け箱は空。'};
  const value=state.values[name];
  const next={...state,queues:{...state.queues,[name]:waiting},last:name};
  if(card.question)return {...next,replies:[...state.replies,{name,value}],note:names[name]+'から'+value+'と返した。'};
  return {...next,values:{...state.values,[name]:value+card.add},note:names[name]+'の帳面は'+(value+card.add)+'になった。'};
}
const replyLine=replies=>replies.map(r=>names[r.name]+r.value).join('、');
function mailRead({values,queues,replies,note}){
  const waiting=name=>queues[name].map(card=>card.question?'照会':'荷'+card.add).join('、')||'空';
  return [['西の帳面',String(values.west)],['西の受け箱',waiting('west')],['東の帳面',String(values.east)],['東の受け箱',waiting('east')],
    ['返事の順',replyLine(replies)||'まだない'],['今回の結果',note]];
}
const west='西の係が箱の先頭の札を読む';
const east='東の係が箱の先頭の札を読む';
const delivery={
  prompt:'西へ荷3、東へ荷10の札を入れましょう。先に東の係を動かし、西の札は待ったままか確かめます。その後で西の係も動かします。',
  controls:{postWest:'西の受け箱に荷3の札を入れる',postEast:'東の受け箱に荷10の札を入れる',west,east,reset:'最初から試す'},
  start:()=>mailStart(),
  send(state,action){
    if(action==='reset')return mailStart();
    if(action==='postWest'||action==='postEast'){
      const name=action==='postWest'?'west':'east';
      const handled=state.values[name]!==mailStart().values[name];
      if(handled||state.queues[name].length)return {...state,note:'その荷札はすでに届けた。'};
      return enqueue(state,name,parcels[name]);
    }
    const next=serve(state,action);
    return action==='east'&&next.values.east===10&&next.values.west===9&&next.queues.west.length&&next.last==='east'?
      {...next,note:'東の帳面だけが10になった。西の箱にはまだ荷3の札がある。'}:next;
  },
  read:mailRead,
  checks:{'西の札を残したまま東の帳面だけを更新する':s=>s.values.east===10&&s.values.west===9&&s.queues.west.length===1,
    '西の係を動かし、西の帳面を12にする':s=>s.values.west===12},
};
const westQuery={
  prompt:'西の帳面は初め9です。荷3を加える前と後で、西の箱へ数を尋ねる札を入れ、届いた順に札を処理して返事を比べましょう。',
  controls:{ask:'西の係へ今の数を尋ねる札を入れる',add:'西の受け箱に荷3の札を入れる',west,reset:'最初から試す'},
  start:()=>mailStart(),
  send(state,action){
    switch(action){
      case 'reset':return mailStart();
      case 'ask':return enqueue(state,'west',asks);
      case 'add':return state.values.west===9&&!state.queues.west.some(card=>!card.question)?enqueue(state,'west',parcels.west):
        {...state,note:'荷3の札はもう届けた。'};
      case 'west':return serve(state,'west');
    }
  },
  read:mailRead,
  checks:{'荷3が加わる前の返事を記録する':s=>s.replies.at(-1)?.value===9,
    '荷3の札を先に処理した後の返事を記録する':s=>s.replies.at(-1)?.value===12},
};
const both={
  prompt:'二つの箱にはそれぞれ荷札と照会が一枚ずつ、この順に入っています。東に先に返事をしてもらう場合と、西が先の場合を比べます。箱の中では先頭の札から処理します。',
  controls:{east,west,reset:'同じ四枚で最初から試す'},
  start:()=>mailStart({west:[parcels.west,asks],east:[parcels.east,asks]}),
  send(state,action){
    if(action==='reset')return both.start();
    const next=serve(state,action);
    return next.replies.length===2&&next.replies.length!==state.replies.length?
      {...next,note:next.note+'返事は'+replyLine(next.replies)+'の順。'}:next;
  },
  read:mailRead,
  checks:{'東が先に返事をする順を確かめる':s=>s.replies.length===2&&s.replies[0].name==='east',
    '西が先に返事をする順を確かめる':s=>s.replies.length===2&&s.replies[0].name==='west'},
};

const cards=[
  {name:'甲',route:['港','森','泉','山']},{name:'乙',route:['港','泉','森','山']},
  {name:'丙',route:['港','森','山']},{name:'丁',route:['港','泉','山']},
];
const routes={
  prompt:'港から山までの道を描いた色札が四枚あります。「四か所すべてを通る」「森から泉へ、この順で寄る」の二枚の条件札を掛け、残った道を見ましょう。',
  controls:{all:'四か所すべてを通る条件を掛け外しする',ordered:'森を泉より先に通る条件を掛け外しする'},
  start:()=>({all:false,ordered:false,cards,note:''}),
  send(state,action){
    const next={...state,[action]:!state[action]};
    next.cards=cards.filter(({route})=>{
      const forest=route.indexOf('森'),spring=route.indexOf('泉');
      return (!next.all||route.length===4)&&(!next.ordered||(forest>=0&&spring>forest));
    });
    return {...next,note:'残った札は'+next.cards.map(card=>card.name).join('、')+'の'+next.cards.length+'枚。'};
  },
  read:state=>[
    ['四か所すべてを通る',state.all?'条件あり':'条件なし'],['森を泉より先に通る',state.ordered?'条件あり':'条件なし'],
    ...cards.map(card=>[card.name,card.route.join(' → ')+'（'+(state.cards.includes(card)?'台に残る':'取り除いた')+'）']),
    ['今回の結果',state.note],
  ],
  checks:{'四か所を通る甲と乙を残す':s=>s.all&&!s.ordered&&s.cards.length===2,
    '二つの条件を掛け、甲だけを残す':s=>s.all&&s.ordered&&s.cards.length===1},
};

const split=([a,b])=>[(a+b)*Math.SQRT1_2,(a-b)*Math.SQRT1_2];
function brightness(beams){
  return [0,1].map(exit=>Math.round(100*beams.reduce((sum,{weight,ray})=>sum+weight*ray[exit]**2,0)));
}
function observe(beams){
  return beams.flatMap(({ray,weight})=>ray.map((value,exit)=>({weight:weight*value**2,ray:exit===0?[1,0]:[0,1]})))
    .filter(({weight})=>weight>0);
}
const mirror={
  prompt:'光を入口0から送り、同じ鏡の仕掛けを一度、二度と通します。それから、一度通したところで行き先を覗く試しを比べます。見える明るさは、同じ試しを何度も繰り返した時の割合です。',
  controls:{turn:'光を鏡の仕掛けにもう一度通す',peek:'途中で行き先を覗く試しにする',reset:'入口0から試し直す'},
  start:()=>({beams:[{weight:1,ray:[1,0]}],turns:0,peeked:false,lights:[100,0],note:''}),
  send(state,action){
    if(action==='reset')return mirror.start();
    if(action==='peek'){
      if(state.turns!==1||state.peeked)return {...state,note:'鏡を一度通したところで、途中の行き先を覗ける。'};
      return {...state,beams:observe(state.beams),peeked:true,note:'途中で行き先を覗くと、一度に見える道は一つ。道ごとにその先を調べる。'};
    }
    if(state.turns>=2)return {...state,note:'鏡を二度通した。最初から別の試しもできる。'};
    const beams=state.beams.map(beam=>({...beam,ray:split(beam.ray)}));
    const lights=brightness(beams);
    return {...state,beams,lights,turns:state.turns+1,
      note:(state.peeked?'途中で覗いた試しでは':'')+'出口1は'+lights[1]+'%。'};
  },
  read:({turns,peeked,lights,note})=>[['鏡を通した回数',turns+'回'],['途中で覗いたか',peeked?'覗いた':'覗いていない'],
    ['出口0',lights[0]+'%'],['出口1',lights[1]+'%'],['今回の結果',note]],
  checks:{
    '一度通した時に出口が半分ずつになることを確かめる':s=>s.turns===1&&!s.peeked&&s.lights[1]===50,
    '途中で覗かず二度通し、出口1が暗くなることを確かめる':s=>s.turns===2&&!s.peeked&&s.lights[1]===0,
    '途中で覗いた試しでは出口が半分ずつになることを確かめる':s=>s.turns===2&&s.peeked&&s.lights[1]===50,
  },
};
function orders(stops){
  return stops<=1?1:stops*orders(stops-1);
}
const exhibit={
  prompt:'道の札は港を出発し、残りの場所をすべて回ります。一か所増やすと道順を描いた札は何枚要るでしょう。鏡の台では二度試し、一度に読める出口の数を確かめます。',
  controls:{extend:'港から回る場所を三か所から四か所に増やす',ray:'鏡を一度通った光が、どちらの出口に着くか見る'},
  start:()=>({stops:3,seed:17,readings:[],note:''}),
  send(state,action){
    if(action==='extend')return {...state,stops:4,note:'道順は'+orders(3)+'通りから'+orders(4)+'通り。'};
    const seed=(Math.imul(state.seed,1664525)+1013904223)>>>0;
    const chance=split([1,0])[0]**2;
    const exit=seed/2**32<chance?0:1;
    const readings=[...state.readings,exit];
    return {...state,seed,readings,note:'覗く回数は'+readings.length+'回、出口を読めるのは1回に一つ。'};
  },
  read:({stops,readings,note})=>[['道の札','港から回る'+stops+'か所で'+orders(stops)+'枚'],
    ['出口を覗いた控え',readings.map(exit=>'出口'+exit).join('、')||'まだない'],['今回の結果',note]],
  checks:{'回る場所が増えた時の道札の枚数を確かめる':s=>s.stops===4,
    '二度試し、一回で読めるのは一つの出口だと確かめる':s=>s.readings.length>=2},
};

export const workshopMailboxesAndModelsExperiments={
  'workshop-give-each-tally-keeper-a-mailbox':playEvents([delivery,westQuery,both]),
  'workshop-compare-the-workshops-two-new-computing-models':playEvents([routes,mirror,exhibit]),
};
