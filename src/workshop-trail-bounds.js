import {flowFromHistory} from './augmenting-flow.js';
import {changingConditions,measurement,playEvents} from './workshop-measurements.js';

const bundles={small:4,heavy:6};
const addOns=[1,2,3];
function exploreBundles(initial,prune){
  let visited=0,qualify=0;
  function walk(weight,i){
    visited++;
    if(prune&&weight>5)return;
    if(i===addOns.length){
      if(weight<=5)qualify++;
      return;
    }
    walk(weight,i+1);
    walk(weight+addOns[i],i+1);
  }
  walk(initial,0);
  return [['調べた途中と最後の組の数',visited],['荷車に載せられた組の数',qualify]];
}
const loadTree=measurement('荷車には重さ5まで載ります。最初の包みが4の枝と6の枝で、さらに包みを足していきます。重すぎて戻った枝を先に閉じた場合と、全部調べた場合を比べよう。',
  [['load','最初の包み',{small:'重さ4',heavy:'重さ6'}],['policy','荷の調べ方',{all:'一番先の組まで見る',prune:'重すぎる枝は閉じる'}]],({load,policy})=>exploreBundles(bundles[load],policy==='prune'),
  Object.keys(bundles).flatMap(load=>['all','prune'].map(policy=>({load,policy}))));
const pathCases={high:{already:8,least:3,tail:[3,5,4]},low:{already:4,least:3,tail:[4,5,3]}};
const checkPath=measurement('すでに十刻の道を見つけています。いま通った時間と、この先で最も短くてもかかる時間を合わせて、別の道がもっと早い可能性があるか見よう。',
  [['road','調べる道',{high:'ここまで八刻の道',low:'ここまで四刻の道'}],['plan','探し方',{all:'支道を全部見る',bound:'見つけた十刻より良くなる道だけ先を調べる'}]],({road,plan})=>{
    const {already,least,tail}=pathCases[road];
    const limit=already+least;
    const visited=plan==='bound'&&limit>=10?[]:tail.map(time=>already+time);
    return [['どんなに早くてもかかる刻',limit],['調べた先の道',visited.length],['いちばん早く着く刻',Math.min(10,...visited)]];
  },Object.keys(pathCases).flatMap(road=>['all','bound'].map(plan=>({road,plan}))));
const firstRoad=measurement('Xは四刻歩いて残り三刻以上、Yは二刻歩いて残り七刻以上です。今までの時間だけで選んだ場合と、これからの短さも合わせて選んだ場合で、最初に見る道を比べよう。',
  [['method','先に見る道を決める数',{started:'歩いた時間だけ',bounds:'歩いた時間と残りの最小を足す'}]],({method})=>{
    const routes=[['X',4,3],['Y',2,7]];
    const score=([,done,left])=>done+(method==='bounds'?left:0);
    routes.sort((a,b)=>score(a)-score(b));
    return [['見る順',routes.map(([name])=>name).join('、')],['最初の道で使った数',score(routes[0])]];
  },[{method:'started'},{method:'bounds'}]);

const productTargets={'0':'0まで','4':'4まで','6':'6まで'};
function byCounting(max){
  const trace=[];
  let product=1;
  for(let value=1;value<=max;value++){product*=value;trace.push(product);}
  return {product,trace};
}
const countProduct=measurement('一から順に数を掛けます。途中の積を置く欄は一つです。何も掛けない場合も、六まで掛けた場合も、最後に残った数を調べよう。',
  [['max','どこまで掛けるか',productTargets]],({max})=>{
    const {product,trace}=byCounting(Number(max));
    return [['欄に書いた順番',trace.join('、')||'最初の1のまま'],['最後の積',product]];
  },[0,4,6].map(max=>({max})));
function byWaiting(max){
  const waiting=[],turns=[];
  let value=max,product=1;
  while(value>1){waiting.push(value);value--;}
  const depth=waiting.length;
  while(waiting.length){product*=waiting.pop();turns.push(product);}
  return {depth,base:value,product,turns};
}
const waitProduct=measurement('四までの積を求める人が、まず三までを別の人に頼みます。もう頼まなくてよい数まで下りたら、答えを順に戻して掛けるところを見よう。',
  [['max','どこまで掛けるか',productTargets]],({max})=>{
    const {base,depth,product,turns}=byWaiting(Number(max));
    return [['これ以上頼まない数',base],['頼んで答えを待つ最大の人数',depth],['戻ってきた途中の答え',turns.join('、')||'待つ仕事はない'],['最後の積',product]];
  },[0,4,6].map(max=>({max})));
const trackProduct=measurement('順に掛ける台と、一つ小さい積を聞く台に同じ仕事を渡します。四と六で答えが違うか、待つ途中で何か所の記録が必要か比べてね。',
  [['mode','台の決まり',{repeat:'手元に順に書く',ask:'別の人に小さい積を聞く'}],['max','掛ける数',{'4':'四まで','6':'六まで'}]],({mode,max})=>{
    const rec=byWaiting(Number(max)),flat=byCounting(Number(max));
    return [['最後の積',mode==='repeat'?flat.product:rec.product],['置いておく途中の記録',mode==='repeat'?1:rec.depth],
      ['二つの方法の答え',rec.product===flat.product?'同じ':'違う']];
  },['repeat','ask'].flatMap(mode=>[4,6].map(max=>({mode,max}))));

const fields={path:[['A','B'],['B','C'],['C','D']],cross:[['A','B'],['A','C'],['A','D'],['B','D']]};
const letters=['A','B','C','D'];
function crossing(field,order){
  const edges=fields[field];
  const placed=new Set(),chosen=[];
  for(const index of order){
    const edge=edges[index];
    if(!edge||edge.some(point=>placed.has(point)))continue;
    chosen.push(edge.join('と'));
    edge.forEach(point=>placed.add(point));
  }
  const remaining=edges.filter(edge=>edge.every(point=>!placed.has(point))).map(edge=>edge.join('と'));
  return {placed,chosen,remaining};
}
const roadMarker={
  prompt:'選んだ道の両端に目印を置きます。先に一つでも目印がある道は選べません。真ん中の道から選んだ場合と、離れた二本を使った場合を比べよう。',
  controls:{first:'AとBの道を選ぶ',middle:'BとCの道を選ぶ',last:'CとDの道を選ぶ',clear:'目印を一度外す'},
  start:()=>({order:[]}),
  send(state,action){
    if(action==='clear')return {order:[],note:'目印を外しました。'};
    const index={first:0,middle:1,last:2}[action];
    const newOrder=[...state.order,index];
    const previous=crossing('path',state.order);
    const next=crossing('path',newOrder);
    return {order:next.chosen.length>previous.chosen.length?newOrder:state.order,note:next.chosen.length>previous.chosen.length?'道の両端に印を置いた。':'端に印がある道は追加しない。'};
  },
  read(state){
    const result=crossing('path',state.order);
    return [['選んだ道',result.chosen.join('、')||'なし'],['置いた目印',[...result.placed].join('、')||'なし'],['印が届かない道',result.remaining.join('、')||'なし']];
  },
  checks:{'真ん中の道の両端で見張る':s=>s.order.join(' ')==='1','離れた二本の両端で見張る':s=>s.order.join(' ')==='0 2'},
};
function smallestCover(edges){
  const candidates=Array.from({length:1<<letters.length},(_,mask)=>letters.filter((_,i)=>mask&(1<<i)));
  const covers=candidates.filter(marked=>edges.every(edge=>edge.some(letter=>marked.includes(letter))));
  return Math.min(...covers.map(places=>places.length));
}
const bestMark=measurement('離れた二本を見張るには、各道のどちらか一端に一つずつ印が要ります。その数を目安にし、両端に置いた印と、全ての場所を試して得た最も少ない数を比べよう。',
  [['field','調べる地図',{path:'三本の道がまっすぐ続く',cross:'Aから三本の道が分かれる'}]],({field})=>{
    const {chosen,placed}=crossing(field,[0,1,2,3]);
    return [['絶対に必要な目印の数',chosen.length],['両端に置いたときの目印の数',placed.size],['全部を試して分かった最も少ない数',smallestCover(fields[field])]];
  },Object.keys(fields).map(field=>({field})));
const finishMarks=measurement('置いた目印から届かない道があるなら、まだ追加できます。一つだけ置いた試しと、もう一つ離れた道を足した試しで、残った道を確かめよう。',
  [['count','選ぶ道の数',{'1':'最初の道だけ','2':'離れた道も追加する'}]],({count})=>{
    const {remaining,placed}=crossing('path',count==='1'?[0]:[0,2]);
    return [['置いた目印',[...placed].join('、')],['印が届かない道',remaining.join('、')||'なし']];
  },[{count:1},{count:2}]);
const markEvents=playEvents([roadMarker]);
const markMeasures=changingConditions([bestMark,finishMarks]);
const mixedMarkers={
  prompts:[...markEvents.prompts,...markMeasures.prompts],
  start:stage=>stage?markMeasures.start(stage-1):markEvents.start(0),
  apply:(state,action,stage)=>stage?markMeasures.apply(state,action,stage-1):markEvents.apply(state,action,0),
  controls:stage=>stage?markMeasures.controls(stage-1):markEvents.controls(0),
  view:(state,stage)=>stage?markMeasures.view(state,stage-1):markEvents.view(state,0),
  complete:(stage,state)=>stage?markMeasures.complete(stage-1,state):markEvents.complete(0,state),
  pending:(stage,state)=>stage?markMeasures.pending(stage-1,state):markEvents.pending(0,state),
};


const waterPaths={long:'SからA、Bを通ってTへ流す',reverse:'SからBへ行き、前にAから来た流れを戻してTへ流す',
  top:'SからAを通ってTへ流す',bottom:'SからBを通ってTへ流す'};
function flowRead(state){
  const flow=flowFromHistory(state.history);
  return [['砦へ届く量',flow.AT+flow.BT],['AからBに残った量',flow.AB],['SからA、SからBに流した量',flow.SA+'、'+flow.SB]];
}
const routeWater={
  prompt:'森から砦へ水を送ります。各道は1まで。まずAとBの両方を通る道で一つ送ってから、もう一つ送れそうな道を探してね。',
  controls:{...waterPaths,clear:'水をいったん止める'},
  start:()=>({history:[],blocked:false}),
  send(state,action){
    if(action==='clear')return {history:[],blocked:false,note:'水を止めました。'};
    const history=[...state.history,action];
    try{flowFromHistory(history);return {history,blocked:false,note:'水を流して水路の量を更新した。'};}
    catch(error){
      if(!(error instanceof RangeError))throw error;
      return {...state,blocked:true,note:'その道に残りの空きがない。'};
    }
  },
  read:state=>[...flowRead(state),['直前に試した道',state.blocked?'空きがなく流せなかった':'使える水路を記録した']],
  checks:{'最初の一本で砦へ水を届ける':s=>s.history.join(' ')==='long'&&!s.blocked,
    '使われている水路で増やせないことを確かめる':s=>s.history.join(' ')==='long'&&s.blocked},
};
const repairWater={
  ...routeWater,
  prompt:'途中の水を別の道へ回せます。AからBへ通っていた水を使わないように組み替えて、砦へ二つ届けよう。',
  start:()=>({history:['long'],blocked:false}),
  checks:{'流れを組み替えて砦に二つ送る':s=>s.history.join(' ')==='long reverse'&&!s.blocked},
};
const fieldSteps={left:[0,3],mid:[2,3],right:[4,1],past:[4,2]};
const walkField=measurement('別の工房では、二人に任せる仕事の数を決めます。左の人は4まで、右の人は3まで、二人で5まで。角ごとに仕上がる分を数え、行けない角へ進もうとした場合も見よう。',
  [['corner','二人へ任せる仕事',{left:'左に0、右に3',mid:'左に2、右に3',right:'左に4、右に1',past:'左に4、右に2'}]],({corner})=>{
    const [left,right]=fieldSteps[corner];
    const valid=left<=4&&right<=3&&left+right<=5;
    return [['引き受けた仕事の合計',left+right],['工房で扱えるか',valid?'条件の中':'どちらかの上限を超える'],
      ['仕上がりの点数',valid?4*left+3*right:'仕事に回せない']];
  },Object.keys(fieldSteps).map(corner=>({corner})));
const firstWater=playEvents([routeWater,repairWater]);
const lastWater=changingConditions([walkField]);
const waterRoutes={
  prompts:[...firstWater.prompts,...lastWater.prompts],
  start:stage=>stage===2?lastWater.start(0):firstWater.start(stage),
  apply:(state,action,stage)=>stage===2?lastWater.apply(state,action,0):firstWater.apply(state,action,stage),
  controls:stage=>stage===2?lastWater.controls(0):firstWater.controls(stage),
  view:(state,stage)=>stage===2?lastWater.view(state,0):firstWater.view(state,stage),
  complete:(stage,state)=>stage===2?lastWater.complete(0,state):firstWater.complete(stage,state),
  pending:(stage,state)=>stage===2?lastWater.pending(0,state):firstWater.pending(stage,state),
};
export const workshopTrailBounds={
  'workshop-stop-exploring-a-branch-that-cannot-improve-the-answer':changingConditions([loadTree,checkPath,firstRoad]),
  'workshop-find-the-same-product-by-repeating-or-calling-smaller-steps':changingConditions([countProduct,waitProduct,trackProduct]),
  'workshop-cover-every-trail-using-disjoint-pairs-as-a-bound':mixedMarkers,
  'workshop-reroute-earlier-flow-to-let-more-water-through':waterRoutes,
};
