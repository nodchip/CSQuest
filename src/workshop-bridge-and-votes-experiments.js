import {playEvents} from './workshop-measurements.js';

const gate={
  prompt:'橋が閉じている間に、西の書庫は通行札の残りを7枚から9枚に書き替えます。東で控えを読み、橋が開いて新しい写しを受け取った後と比べましょう。',
  controls:{update:'西の書庫が通行札の数を9に直す',open:'橋が開き、使いが渡れるようになる',sync:'西の新しい控えを東へ運ぶ',
    read:'東の書庫でいまある控えを読む',reset:'橋が閉じた時から試す'},
  start:()=>({west:7,east:7,open:false,read:null,note:''}),
  send(state,action){
    if(action==='reset')return gate.start();
    if(action==='update')return {...state,west:9,read:null,note:'西で書き替えが済んだ。'};
    if(action==='open')return {...state,open:true,note:'使いが橋を渡れる。'};
    if(action==='sync')return state.open?{...state,east:state.west,read:null,note:'使いが西の控えを東へ届けた。'}:
      {...state,note:'橋が閉じていて控えを運べない。'};
    const note=state.east===7?'東の控えで見えた数は7。':'新しい控えで'+state.east+'を読んだ。';
    return {...state,read:state.east,note};
  },
  read:({west,east,open,read,note})=>[['西の帳面',String(west)],['東の控え',String(east)],['橋',open?'開いた':'閉じた'],
    ['東が読んだ数',read??'まだ読んでいない'],['今回の結果',note]],
  checks:{'西で9にしたあとも東が7しか読めないことを記録する':s=>s.west===9&&s.read===7,
    '新しい控えが東へ届き、9を読めることを確かめる':s=>s.read===9},
};

const desk={
  prompt:'通行の許しには確かめた最新の通行札の数が必要です。道案内は朝の控えを渡して構いません。橋が閉じ、西を確かめられない間に、前の控えで答える場合と確認を待つ場合を試しましょう。',
  controls:{permit:'通行札の枚数を尋ねられる',tour:'道案内を尋ねられる',saved:'朝の控えを使って答える',verified:'西で確認できるまで返事を保留する'},
  start:()=>({request:null,result:null,note:''}),
  send(state,action){
    if(action==='permit'||action==='tour')return {request:action,result:null,note:'東の書庫に相談が来た。'};
    if(!state.request)return {...state,note:'まずどちらを尋ねられたか決めよう。'};
    if(action==='verified')return {...state,result:'held',note:(state.request==='permit'?'通行札':'道案内')+'の答えは確認まで保留。'};
    return state.request==='permit'?{...state,result:'old',note:'前の7では通行を決められない。西が書き替えたかもしれない。'}:
      {...state,result:'guide',note:'道案内は朝の控えと添えて渡した。'};
  },
  read:({request,result,note})=>[['尋ねられたこと',request==='permit'?'通行札':request==='tour'?'道案内':'まだない'],
    ['東が持っているもの','橋が閉じる前の朝の控え'],['案内を渡したか',result==='guide'?'朝の控えとして渡した':'まだ'],['今回の結果',note]],
  checks:{'通行札は古い控えでは決められないと確かめる':s=>s.request==='permit'&&s.result==='old',
    '最新の確認が要る通行札は保留する':s=>s.request==='permit'&&s.result==='held',
    '道案内は朝の控えだと明示して渡す':s=>s.request==='tour'&&s.result==='guide'},
};

const reopen={
  prompt:'西で通行札が9枚になった後、まだ東に控えが届いていません。問い合わせを受け、確認できない時と、橋が開いて控えを照合した時に、それぞれ何を知らせるか記録しましょう。',
  controls:{request:'通行札の数の問い合わせを受ける',announce:'いま確認できたことを伝える',
    open:'橋を開き、使いが渡れるようにする',take:'届いた控えを西の帳面と照合する',reset:'橋が閉じた時から試す'},
  start:()=>({requested:false,open:false,confirmed:null,report:null,note:''}),
  send(state,action){
    if(action==='reset')return reopen.start();
    if(action==='request')return {...state,requested:true,note:'通行札の数を教えてほしいと頼まれた。'};
    if(action==='open')return {...state,open:true,note:'橋が開いた。'};
    if(action==='take')return state.open?{...state,confirmed:9,note:'今の西の帳面と照合した。'}:{...state,note:'橋が閉じていて、西に照合できない。'};
    if(!state.requested)return {...state,note:'まだ通行札の問い合わせを受けていない。'};
    if(state.confirmed===null)return {...state,report:'pending',note:'いまは通行札の数を確かめられない、と知らせた。'};
    return {...state,report:state.confirmed,note:'届いた控えを照合し、通行札は'+state.confirmed+'枚と伝えた。'};
  },
  read:({open,confirmed,report,note})=>[['橋',open?'開いた':'閉じた'],['西と確かめた通行札の数',confirmed??'未確認'],
    ['最後に伝えたこと',report==='pending'?'今は数を確認できない':report===null?'まだ伝えていない':report+'枚'],['今回の結果',note]],
  checks:{'西を確かめていない間は未確認だと伝える':s=>s.report==='pending','回復後に西と照合し、新しい数を伝える':s=>s.report===9},
};

const votes={a:'第一案',b:'第一案',d:'第二案'};
const ballots=mode=>[...Object.entries(votes).map(([site,plan])=>({site,plan})),
  ...(mode==='conflict'?[{site:'c',plan:'第一案'},{site:'c',plan:'第二案'}]:[])];
const labels={a:'甲',b:'乙',c:'丙',d:'丁'};
const nameList=sites=>sites.map(site=>labels[site]).join('と')||'なし';
const compare={
  prompt:'同じ投票で丙から返事がない場合と、丙の印が二つの案に付く場合を比べます。札の合計だけでなく、どの印が付いているか確かめましょう。',
  controls:{silent:'丙から返事がない試しにする',conflict:'丙から返事が二通届く試しにする',inspect:'受け取った札の印を照合する'},
  start:()=>({mode:null,cards:[],both:false,note:''}),
  send(state,action){
    if(action!=='inspect')return {mode:action,cards:[],both:false,note:'試す返事を選んだ。'};
    if(!state.mode)return {...state,note:'どの返事が届くか決めよう。'};
    const cards=ballots(state.mode);
    const plans=cards.filter(card=>card.site==='c').map(card=>card.plan);
    const both=new Set(plans).size>1;
    return {...state,cards,both,note:both?'丙の印が両方の案にある。丙は一か所として扱う。':'丙の返事はない。'};
  },
  read:({cards,note})=>['第一案','第二案'].map(plan=>[plan+'に付いた印',nameList(cards.filter(card=>card.plan===plan).map(card=>card.site))]).concat([['今回の結果',note]]),
  checks:{'返事のない記録所を確認する':s=>s.mode==='silent'&&s.cards.length===3,
    '一か所から食い違う返事があると確認する':s=>s.both},
};
const claimed=[['a','b','c'],['b','c','d']];
const groups={
  prompt:'第一案の三つの印は甲・乙・丙です。第二案も乙・丙・丁の三つがあると聞きました。重なる印を探し、実際に受け取った控えと照らし合わせましょう。',
  controls:{read:'二組の印を重ねて読む',verify:'各記録所から届いた元の控えを照合する'},
  start:()=>({read:false,checked:null,note:''}),
  send(state,action){
    const intersection=claimed[0].filter(site=>claimed[1].includes(site));
    if(action==='read')return {...state,read:true,checked:null,note:'二組に重なるのは'+nameList(intersection)+'。'};
    if(!state.read)return {...state,note:'まず両方の組に入る印を調べよう。'};
    const known=ballots('conflict');
    const checked=claimed.map((members,i)=>members.filter(site=>known.some(card=>card.site===site&&card.plan===(i===0?'第一案':'第二案'))));
    return {...state,checked,note:'乙は第一案にだけ返事をした。第二案に残った印は'+(checked[1].length===2?'二':checked[1].length)+'つ。'};
  },
  read:({read,checked,note})=>[
    ['第一案の印',read?nameList(claimed[0]):'まだ見ていない'],['第二案にあるという印',read?nameList(claimed[1]):'まだ見ていない'],
    ['照合済みの第一案・第二案',checked?checked.map(nameList).join('／'):'未確認'],['今回の結果',note],
  ],
  checks:{'二組の記録所が乙・丙で重なることを確認する':s=>s.read&&s.checked===null,
    '第二案の乙の印には続けて照合できる控えがなく、三つに足りないと確かめる':s=>s.checked?.[0].length===3&&s.checked[1].length<3},
};

const weight=items=>items.reduce((total,value)=>total+value,0);
const work={
  prompt:'別の模型では、引き継いだ仕事の札に、済ませた仕事の量を書き足していきます。量が同じ西と東の記録を比べ、西で仕事を追加したあとにもう一度調べましょう。',
  controls:{inspect:'西と東が積んだ仕事の量を比べる',work:'西で新しく二つ分の仕事を終え、控えに加える',reset:'同じ量のところから試す'},
  start:()=>({west:[2,2],east:[1,3],read:false,note:''}),
  send(state,action){
    if(action==='reset')return work.start();
    if(action==='work')return {...state,west:[...state.west,2],read:false,note:'西が新しく二つ分の仕事を加えた。'};
    const west=weight(state.west),east=weight(state.east);
    const note=west===east?'積んだ仕事はどちらも'+west+'。一つには決まらない。':
      '積んだ仕事は西'+west+'、東'+east+'。今は西の記録を選ぶ。';
    return {...state,read:true,note};
  },
  read:({west,east,note})=>[['西の控えの仕事',west.join('、')],['東の控えの仕事',east.join('、')],['今回の結果',note]],
  checks:{'仕事の量が同じで、記録が分かれることを確認する':s=>s.read&&weight(s.west)===weight(s.east),
    '仕事が加わった方の記録を確認する':s=>s.read&&weight(s.west)>weight(s.east)},
};

export const workshopBridgeAndVotesExperiments={
  'workshop-choose-what-to-tell-each-village-when-the-bridge-is-cut':playEvents([gate,desk,reopen]),
  'workshop-compare-confirmations-when-replies-may-disagree':playEvents([compare,groups,work]),
};
