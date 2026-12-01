import {changingConditions,measurement} from './workshop-measurements.js';
import {colorGrid} from './workshop-graphics-experiments.js';

const dark=[39,50,64],blue=[113,171,222],gold=[224,179,99];
const pitchers=['大','中','小'],capacity=[8,5,3],initial=[8,0,0],target=[4,4,0];
const pours=Object.fromEntries(pitchers.flatMap((from,i)=>pitchers.flatMap((to,j)=>i===j?[]:[[i+'-'+j,from+'から'+to+'へ注ぐ']])));
const amounts=values=>values.join('・');
const finished=values=>values.every((volume,i)=>volume===target[i]);
function pour(values,move,closed='') {
  if(move===closed)return {values,water:0};
  const [from,to]=move.split('-').map(Number);
  const water=Math.min(values[from],capacity[to]-values[to]);
  const next=[...values];
  next[from]-=water;
  next[to]+=water;
  return {values:next,water};
}
function pitcherImage(values) {
  const pixels=values.flatMap((volume,pitcher)=>Array.from({length:8},(_,i)=>i<volume?blue:i<capacity[pitcher]?gold:dark));
  return colorGrid(pixels,8,'上から大・中・小。青は水が入った量、金はまだ入る量。杯数は下に表示します。',16);
}
function searchJugs(start,closed,dedup=true,maxDepth=24) {
  const queue=[{values:start,path:[]}];
  const found=new Set([amounts(start)]);
  let examined=0;
  for(let i=0;i<queue.length;i++){
    const state=queue[i];
    examined++;
    if(finished(state.values))return {path:state.path,examined};
    if(state.path.length===maxDepth)continue;
    for(const move of Object.keys(pours)){
      const next=pour(state.values,move,closed);
      if(!next.water)continue;
      const key=amounts(next.values);
      if(dedup&&found.has(key))continue;
      found.add(key);
      queue.push({values:next.values,path:[...state.path,move]});
    }
  }
  return {path:null,examined};
}
const jugComparisons=changingConditions([
  measurement('八杯の水を、大と中の水差しに四杯ずつ分けます。大には八杯、中には五杯、小には三杯入ります。水がどこに入っているかを変えて、次に注げる向きと量を調べましょう。',[
    ['case','いま入っている水',{full:'大に八杯',middle:'大に三杯、中に五杯',goal:'大と中に四杯ずつ'}],
  ],({case:kind})=>{
    const values=kind==='full'?initial:kind==='middle'?[3,5,0]:target;
    const choices=Object.keys(pours).flatMap(move=>{
      const {water}=pour(values,move);
      return water?[pours[move]+'と'+water+'杯移る']:[];
    });
    return [['大・中・小の量',amounts(values)+'杯'],['水の合計',values.reduce((a,b)=>a+b,0)+'杯'],
      ['次に注げる向き',choices.join('、')],['四杯ずつに分かれたか',finished(values)?'分かれた':'まだ分かれていない']];
  },[{case:'full'},{case:'middle'},{case:'goal'}],({case:kind})=>pitcherImage(kind==='full'?initial:kind==='middle'?[3,5,0]:target)),
  measurement('大から中へ注ぎ、そのまま中から大へ戻すと、初めと同じ量になります。三手先まで注ぎ方を探し、同じ中身を何度も調べる場合と、一度だけ調べる場合の手間を比べます。',[
    ['repeat','同じ中身に戻ったとき',{repeat:'戻った後も調べ直す',once:'三つの量が同じなら調べ直さない'}],
  ],({repeat})=>{
    const result=searchJugs(initial,'',repeat==='once',3);
    return [['三手先までに調べた組',result.examined+'組'],['四杯ずつへの分け方',result.path?'見つかった':'まだ見つからなかった']];
  },[{repeat:'repeat'},{repeat:'once'}]),
  measurement('大から中へ五杯注いだところで、中から小に注ぐ口が壊れました。元の手順の次の一手を試し、使える口だけでいまの量から探し直しましょう。',[
    ['plan','見直す手順',{old:'元の手順の次の一手を試す',new:'壊れた注ぎ口を使わずに探し直す'}],
  ],({plan})=>{
    const values=[3,5,0];
    if(plan==='old')return [['中から小に注いだ後',amounts(pour(values,'1-2','1-2').values)+'杯のまま'],['元の手順','次の一手で止まった']];
    const {path}=searchJugs(values,'1-2');
    return [['新しい注ぎ方の順',path?.map(move=>pours[move]).join(' → ')??'使える分け方はなかった'],
      ['四杯ずつまでに注ぐ回数',path?path.length+'回':'着かなかった']];
  },[{plan:'old'},{plan:'new'}]),
]);
const jug={
  prompts:[jugComparisons.prompts[0],'大、中、小の水差しをひとつずつ使い、実際に注ぎます。注ぐ元が空になるか、注ぐ先がいっぱいになると止まります。大と中に、ちょうど四杯ずつ残しましょう。',...jugComparisons.prompts.slice(1)],
  start:stage=>stage===1?{values:initial}:jugComparisons.start(stage===0?0:stage-1),
  controls:stage=>stage===1?pours:jugComparisons.controls(stage===0?0:stage-1),
  apply(state,action,stage){
    if(stage!==1)return jugComparisons.apply(state,action,stage===0?0:stage-1);
    const {values,water}=pour(state.values,action);
    return [{values},water?pours[action]+'と'+water+'杯移った。大・中・小は'+amounts(values)+'杯。':'空かいっぱいの水差しなので、水は移らなかった。'];
  },
  view:(state,stage)=>stage===1?pitchers.map((name,i)=>[name+'の水差し',state.values[i]+'杯']):jugComparisons.view(state,stage===0?0:stage-1),
  complete:(stage,state)=>stage===1?finished(state.values):jugComparisons.complete(stage===0?0:stage-1,state),
  pending:(stage,state)=>stage===1?finished(state.values)?[]:['大と中に四杯ずつ残す']:jugComparisons.pending(stage===0?0:stage-1,state),
  picture:(stage,state)=>stage===1?pitcherImage(state.values):jugComparisons.picture(stage===0?0:stage-1,state),
};

const routes={S:[['A',4],['B',1],['G',9]],A:[['C',1]],B:[['D',1]],C:[['G',1]],D:[['G',1]]};
const circuit={S:['A','B'],A:['S','C'],B:['C'],C:['A']};
function findTrail(mode) {
  const candidates=[{node:'S',path:['S'],cost:0}];
  const checked=new Set();
  while(candidates.length){
    if(mode==='cost')candidates.sort((a,b)=>a.cost-b.cost);
    const current=candidates.shift();
    if(checked.has(current.node))continue;
    if(current.node==='G')return current;
    checked.add(current.node);
    const branches=(routes[current.node]??[]).map(([node,cost])=>({node,cost:current.cost+cost,path:[...current.path,node]}));
    if(mode==='depth')candidates.unshift(...branches);
    else candidates.push(...branches);
  }
}
function searchTree(depth,method) {
  let visited=0,maxHeld=0;
  if(method==='width'){
    const queue=[0];
    while(queue.length){
      maxHeld=Math.max(maxHeld,queue.length);
      const level=queue.shift();
      visited++;
      if(level<depth)queue.push(level+1,level+1);
    }
  }else{
    function visit(level,limit){
      visited++;
      maxHeld=Math.max(maxHeld,level+1);
      if(level===limit)return;
      visit(level+1,limit);
      visit(level+1,limit);
    }
    for(let limit=0;limit<=depth;limit++)visit(0,limit);
  }
  return {visited,maxHeld};
}
function checkCircuit(once) {
  const queue=[{node:'S',depth:0}];
  const seen=new Set(['S']);
  let roads=0;
  for(let i=0;i<queue.length;i++){
    const {node,depth}=queue[i];
    if(depth===3)continue;
    for(const next of circuit[node]){
      roads++;
      if(once&&seen.has(next))continue;
      seen.add(next);
      queue.push({node:next,depth:depth+1});
    }
  }
  return {visits:queue.length,roads};
}
const trails=changingConditions([
  measurement('出発のSから行き先のGへ、道が三本あります。Aを通る道は順に4、1、1、Bを通る道は1、1、1、SからGへ直接行く道は9かかります。次に調べる順を変え、最初に着いた道と費用を比べましょう。',[
    ['mode','次の札を調べる順',{width:'出発から道の本数が少ない順',depth:'一つの道を左から奥まで',cost:'ここまでの費用が少ない順'}],
  ],({mode})=>{
    const {path,cost}=findTrail(mode);
    return [['最初に着いた道',path.join(' → ')],['道の本数',path.length-1],['かかった費用',cost]];
  },[{mode:'width'},{mode:'depth'},{mode:'cost'}],({mode})=>
    colorGrid(['S','A','B','C','D','G'].map(node=>findTrail(mode).path.includes(node)?blue:dark),6,
      '左からS、A、B、C、D、G。実際の経路と費用は下に表示します。',20)),
  measurement('分かれ道でいつも左右に道が分かれる地図です。いっせいに次の段の札を置く場合と、一段ずつ、初めから奥まで調べ直す場合を比べます。帳面に書いた回数と机に一度に置いた札を数えましょう。',[
    ['depth','何つ先の分かれ道まで',{2:'二つ先',6:'六つ先'}],
    ['method','札の並べ方',{width:'手前から広げ、次を待つ札を机に置く',deepen:'最初から一段ずつ深く調べ、たどった道だけを置く'}],
  ],({depth,method})=>{
    const {visited,maxHeld}=searchTree(Number(depth),method);
    return [['調べた回数',visited+'回'],['一度に机に置いた札の最多',maxHeld+'枚']];
  },[{depth:2,method:'width'},{depth:2,method:'deepen'},{depth:6,method:'width'},{depth:6,method:'deepen'}]),
  measurement('この地図には、前に来た場所に戻る道があります。三歩の範囲で戻っても調べ直す場合と、印を付けて場所ごとに一回だけ調べる場合を比べましょう。',[
    ['seen','同じ場所の扱い',{all:'戻ったところも調べ直す',once:'一度見つけた場所に印を付ける'}],
  ],({seen})=>{
    const {visits,roads}=checkCircuit(seen==='once');
    return [['場所を調べた回数',visits+'回'],['出ていく道を確かめた回数',roads+'回']];
  },[{seen:'all'},{seen:'once'}]),
]);

export const workshopJugTrailExperiments={
  'workshop-discover-the-jug-puzzle-by-generating-its-next-states':jug,
  'workshop-choose-which-unmarked-trail-to-examine-next':trails,
};
