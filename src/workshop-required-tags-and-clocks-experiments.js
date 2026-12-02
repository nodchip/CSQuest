import {playEvents} from './workshop-measurements.js';

const placeNames={north:'北',south:'南',hill:'丘'};
const tagOrder=['north','south'];
const bothTags=received=>tagOrder.every(tag=>received.includes(tag));
const delivery={
  prompt:'配達に要るのは北と南の札です。北だけ届いた時に出られるか調べ、南が届いたら丘の札がなくても出られるか確かめます。',
  controls:{north:'北の札を届ける',south:'南の札を届ける',hill:'丘の札を届ける',dispatch:'配る係が札をそろえて出ようとする',reset:'最初から試す'},
  start:()=>({received:[],result:null,note:''}),
  send(state,action){
    if(action==='reset')return delivery.start();
    if(action!=='dispatch'){
      if(state.received.includes(action))return {...state,note:placeNames[action]+'の札はもう届いている。'};
      return {...state,received:[...state.received,action],result:null,note:placeNames[action]+'の札が届いた。'};
    }
    if(!bothTags(state.received)){
      const note=state.received.includes('north')?'北の札だけでは配れない。南の札を待つ。':'二枚そろうまで配れない。';
      return {...state,result:'waiting',note};
    }
    return {...state,result:'dispatched',note:state.received.includes('hill')?'北と南の札を持って出発した。':'丘の札を待たず、二枚を持って出発した。'};
  },
  read:({received,note})=>[['届いた札',received.map(tag=>placeNames[tag]).join('、')||'まだない'],
    ['配達に使う札','北と南'],['今回の結果',note]],
  checks:{'北だけ届いた時は出発を待つ':s=>s.result==='waiting'&&s.received.includes('north')&&!s.received.includes('south'),
    '北と南がそろったら、丘を待たずに出る':s=>s.result==='dispatched'&&!s.received.includes('hill')},
};
const repeats={
  prompt:'北の札が再び届いてから南の札が到着します。届いた通数と、印が異なる札の枚数を数えましょう。',
  controls:{north:'北の印の札を届ける',south:'南の印の札を届ける',reset:'何も届いていない時から試す'},
  start:()=>({received:[],note:''}),
  send(state,action){
    if(action==='reset')return repeats.start();
    const received=[...state.received,action];
    const unique=[...new Set(received)];
    const note=bothTags(unique)?'北と南の二枚がそろった。':received.length===2&&unique.length===1?
      '二通届いたが、別々の札は一枚。':'届いた札と印を数え直した。';
    return {received,note};
  },
  read:({received,note})=>[['届いた通数',received.length+'通'],['別々の札',[...new Set(received)].map(tag=>placeNames[tag]).join('、')||'まだない'],
    ['今回の結果',note]],
  checks:{'北が二通来ても、別々の札は一枚と数える':s=>s.received.length===2&&s.received.every(tag=>tag==='north'),
    '南の札を受け取り、北と南を一度ずつ数える':s=>bothTags(s.received)},
};

const sequence={
  prompt:'西は番号2、東は番号3まで使いました。西が伝言を送る時と、東が関係のない仕事を一つする時に、各自で番号を一つ進めます。その後、東は伝言を受け取り、自分と伝言の番号の大きい方から一つ進めます。',
  controls:{west:'西が次の番号を付けて伝言を送る',local:'東が別の仕事に次の番号を付ける',receive:'東が伝言を受け取り次の番号を付ける',reset:'番号2と3から試す'},
  start:()=>({west:2,east:3,message:null,local:null,received:null,note:''}),
  send(state,action){
    if(action==='reset')return sequence.start();
    if(action==='west'){
      if(state.message!==null)return {...state,note:'伝言にはすでに番号を付けた。'};
      const west=state.west+1;
      return {...state,west,message:west,note:'西が'+west+'を付けて伝言を送った。'};
    }
    if(action==='local'){
      if(state.local!==null)return {...state,note:'東の別の仕事にはすでに番号を付けた。'};
      const east=state.east+1;
      return {...state,east,local:east,note:state.message===null?'東のひと仕事は'+east+'。':'西の伝言は'+state.message+'、東のひと仕事は'+east+'。'};
    }
    if(state.message===null||state.received!==null)return {...state,note:state.message===null?'まだ伝言が出ていない。':'伝言は受け取り済み。'};
    const east=Math.max(state.east,state.message)+1;
    return {...state,east,received:east,note:'東は伝言を受け取り、次は'+east+'。'};
  },
  read:({west,east,message,local,received,note})=>[['西の番号',String(west)],['東の番号',String(east)],
    ['届く伝言の番号',message??'まだない'],['東の別の仕事の番号',local??'まだない'],['伝言を受け取った時の番号',received??'まだ受け取っていない'],['今回の結果',note]],
  checks:{'伝言と東の別の仕事に番号3と4を付ける':s=>s.message===3&&s.local===4&&s.received===null,
    '伝言を受け取る時に大きい方から進めて5にする':s=>s.local===4&&s.received===5},
};

const routeA={going:6,comingBack:6,offset:2};
const routeB={going:2,comingBack:10,offset:6};
function times({going,comingBack,offset}){
  const start=100;
  const atTower=start+going+offset;
  const reply=atTower+2;
  return [start,atTower,reply,reply-offset+comingBack];
}
function difference([start,arrival,reply,end]){
  return {delay:(end-start)-(reply-arrival),offset:((arrival-start)+(reply-end))/2};
}
const travels=['send','arrive','reply','return'];
const readings=['西を出発','東に到着','東で返事','西に帰着'];
const clock={
  prompt:'使いを西から東へ出します。途上と両方の塔で、時計の読みを四つ残しましょう。東で返事を書く時間を除き、行き帰りの時間が同じとした場合にずれを見積もります。',
  controls:{send:'西の塔を出る',arrive:'東に着き、時計を読む',reply:'東で返事を書き、出る時に時計を読む',
    return:'西に戻り、時計を読む',reset:'出発前から試す'},
  start:()=>({marks:[],result:null,note:''}),
  send(state,action){
    if(action==='reset')return clock.start();
    const index=state.marks.length;
    if(travels[index]!==action)return {...state,note:'使いが今いる場所から、次の行程を進めよう。'};
    const marks=[...state.marks,times(routeA)[index]];
    const result=marks.length===4?difference(marks):null;
    const note=result?'東は'+result.offset+'刻み先と見積もった。':index===1?'出発'+marks[0]+'、東に着いた時は'+marks[1]+'。':
      readings[index]+'した時の時計を記した。';
    return {marks,result,note};
  },
  read:({marks,result,note})=>[...readings.map((label,i)=>[label,marks[i]===undefined?'未確認':String(marks[i])]),
    ['道でかかった往復分',result?result.delay+'刻み':'四つそろったら計算する'],['今回の結果',note]],
  checks:{'出発と到着の時計を記録する':s=>s.marks.length===2,
    '四つの読みから往復の道の時間と時計のずれを見積もる':s=>s.result?.delay===12&&s.result.offset===2},
};
const offsets=[2,3,15];
const combine={
  prompt:'塔との往復から、ずれの候補が2、3、15刻みと出ました。全部を平均した目安と、小さい順に並べた真ん中の目安を計算して比べます。',
  controls:{mean:'三つの差を平均する',middle:'三つを並べて真ん中の差を取る'},
  start:()=>({mode:null,value:null,note:''}),
  send(state,mode){
    const value=mode==='mean'?offsets.reduce((sum,n)=>sum+n,0)/offsets.length:[...offsets].sort((a,b)=>a-b)[1];
    return {mode,value,note:mode==='mean'?'平均は'+value.toFixed(2)+'刻み。':'真ん中は'+value+'刻み。'};
  },
  read:({value,note})=>[['三つの候補',offsets.join('、')],['選んだ目安',value===null?'まだ':Number(value.toFixed(2))+'刻み'],
    ['今回の結果',note]],
  checks:{'平均すると離れた15が目安に影響する':s=>s.mode==='mean'&&s.value>6,
    '真ん中を取ると3になると確かめる':s=>s.mode==='middle'&&s.value===3},
};
const different={
  prompt:'使いが同じ道を往復する試しと、行きと帰りで別の道を通る試しを比べます。模型で道の時間と時計の本当の差を知っている時に、四つの読みからの見積もりとどこが違うか見ましょう。',
  controls:{even:'行き6刻み、帰り6刻みの道を試す',uneven:'行き2刻み、帰り10刻みの道を試す',compare:'四つの時計の読みと見積もりを比べる'},
  start:()=>({route:null,marks:[],result:null,note:''}),
  send(state,action){
    if(action!=='compare')return {route:action==='even'?routeA:routeB,marks:[],result:null,note:'試す道を選んだ。'};
    if(!state.route)return {...state,note:'先に試す道を選ぼう。'};
    const marks=times(state.route);
    const result=difference(marks);
    return {...state,marks,result,note:'見積もりは'+result.offset+'、実際の差'+(result.offset===state.route.offset?'も':'は')+state.route.offset+'。'};
  },
  read:({route,marks,result,note})=>[['行き・帰り',route?route.going+'・'+route.comingBack+'刻み':'道を選んでいない'],
    ['四つの時計の読み',marks.join('、')||'まだ見ていない'],['見積もり',result?result.offset+'刻み':'まだ'],['今回の結果',note]],
  checks:{'同じ長さの道では、見積もりと実際の差が同じ':s=>s.route===routeA&&s.result?.offset===s.route.offset,
    '異なる長さの道では、同じ見積もりでも実際は異なる':s=>s.route===routeB&&s.result?.offset===2&&s.route.offset===6},
};

export const workshopRequiredTagsAndClocksExperiments={
  'workshop-start-the-next-job-with-its-own-results-and-order':playEvents([delivery,repeats,sequence]),
  'workshop-agree-on-a-clock-reading-and-check-the-delays':playEvents([clock,combine,different]),
};
