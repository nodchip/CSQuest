import {changingConditions,measurement} from './workshop-measurements.js';
import {colorGrid} from './workshop-graphics-experiments.js';

const dark=[39,50,64],blue=[113,171,222],gold=[224,179,99];
const routes={
  name:'出発',estimate:3,children:[
    {name:'赤い坂',estimate:3,children:[{name:'赤い坂の先',estimate:7,cost:7}]},
    {name:'青い谷',estimate:5,children:[{name:'青い谷の先',estimate:6,cost:6}]},
  ],
};
function searchWithin(root,limit) {
  const visited=[],outside=[];
  function visit(node){
    if(node.estimate>limit){
      outside.push(node.estimate);
      return null;
    }
    visited.push(node.name);
    if(node.cost!==undefined)return node;
    for(const child of node.children){
      const end=visit(child);
      if(end)return end;
    }
    return null;
  }
  const end=visit(root);
  return {end,visited,outside};
}
function searchAgain(policy) {
  let limit=routes.estimate;
  const thresholds=[];
  let result;
  while(thresholds.length<6){
    thresholds.push(limit);
    result=searchWithin(routes,limit);
    if(result.end||!result.outside.length||policy==='single')break;
    limit=policy==='minimum'?Math.min(...result.outside):Math.max(...result.outside);
  }
  return {...result,thresholds};
}

const leaves=[
  {name:'木立の道',parent:'西の道札',value:4,next:9},
  {name:'崖の道',parent:'東の道札',value:5,next:8},
  {name:'川の道',parent:'南の道札',value:7,next:7},
];
function rearrangeLeaves({room,mark}) {
  const sorted=[...leaves].sort((a,b)=>a.value-b.value);
  const kept=sorted.slice(0,Number(room));
  const removed=sorted.slice(Number(room));
  const backups=mark==='keep'?removed.map(({name,parent,value})=>({name,parent,value})):[];
  const active=[...kept.map(leaf=>({...leaf,value:leaf.next})),...backups].sort((a,b)=>a.value-b.value);
  const best=active[0];
  return {kept,removed,backups,best,regenerated:backups.includes(best)};
}
function recursiveSearch(useBound) {
  const notes=[];
  function visit(node,f,limit){
    if(node.cost!==undefined)return {end:node,score:f};
    const candidates=node.children.map(child=>({node:child,score:Math.max(child.estimate,f)}));
    while(candidates.length){
      candidates.sort((a,b)=>a.score-b.score);
      const [best,alternative]=candidates;
      if(best.score>limit)return {score:best.score};
      const bound=useBound?Math.min(limit,alternative?.score??Infinity):limit;
      notes.push(best.node.name+'は'+best.score+'、この先を調べる上限は'+(Number.isFinite(bound)?bound:'なし'));
      const next=visit(best.node,best.score,bound);
      if(next.end)return next;
      best.score=next.score;
      notes.push(best.node.name+'の見積もりを'+next.score+'として戻した');
    }
    return {score:Infinity};
  }
  return {...visit(routes,routes.estimate,Infinity),notes};
}
const workbench=changingConditions([
  measurement('机に道の札を広げる場所がありません。一度に一本道をたどり、歩いた分と残りの見積もりを足した値を、まず3までに絞ります。上限を越えて行けなかった道を控え、次にどこまで許すか試しましょう。',[
    ['policy','上限を越えた道があったら',{single:'そこで止める',minimum:'越えた中で一番小さい値から試す',maximum:'越えた中で一番大きい値まで広げる'}],
  ],({policy})=>{
    const {end,outside,thresholds,visited}=searchAgain(policy);
    return [['試した上限',thresholds.join(' → ')],['最後に調べた道',visited.join(' → ')],
      ['最後に上限を越えた値',[...new Set(outside)].sort((a,b)=>a-b).join('、')||'なし'],
      ['着いた道と費用',end?end.name+'、費用'+end.cost:'着かなかった']];
  },[{policy:'single'},{policy:'minimum'},{policy:'maximum'}],({policy})=>{
    const {end,thresholds}=searchAgain(policy);
    return colorGrid([3,5,6,7].map(value=>thresholds.includes(value)?end?.cost===value?gold:blue:dark),4,
      '左から上限3、5、6、7。どの順に試し、どの道で着いたかは下に表示します。',23);
  }),
  measurement('机に木立・崖・川の道の札があり、今の見積もりは4、5、7です。二枚しか置けなければ、残りの札は親の道札に見積もりを書き戻せます。その後に木立と崖の見込みが悪くなったら、どうなるでしょう。',[
    ['room','子の札を置ける場所',{2:'二枚まで',3:'三枚まで'}],
    ['mark','机から外す札',{keep:'親の札に見積もりを書く',lose:'見積もりも控えない'}],
  ],settings=>{
    const {kept,removed,backups,best,regenerated}=rearrangeLeaves(settings);
    return [['最初に机に残った札',kept.map(leaf=>leaf.name).join('、')],
      ['机から外した札',removed.map(leaf=>leaf.name).join('、')||'なし'],
      ['親の札に残したもの',backups.map(leaf=>leaf.parent+'に'+leaf.value).join('、')||'なし'],
      ['見込みが変わったあと',best.name+'を'+(regenerated?'札に戻して調べる':'調べる')]];
  },[{room:2,mark:'lose'},{room:2,mark:'keep'},{room:3,mark:'keep'}]),
  measurement('赤い坂は3、青い谷は5と見込んでいます。まず赤い坂に進みますが、その奥に行くには7かかると分かりました。青い谷の見込みを上限にすると、先に着く道は変わるでしょうか。',[
    ['bound','いまの道を調べる上限',{open:'別の候補を見ず、道の奥まで進む',use:'まだ机にある別の道の見積もりを上限にする'}],
  ],({bound})=>{
    const {end,notes}=recursiveSearch(bound==='use');
    return [['札を見直した順',notes.join(' → ')],['着いた道と費用',end.name+'、費用'+end.cost]];
  },[{bound:'open'},{bound:'use'}]),
]);

const moves={left:{name:'左の陣',estimate:2,replies:[7,4]},right:{name:'右の陣',estimate:6,replies:[3,9]}};
const moveKeys=Object.keys(moves);
function playBoard({depth=2,response='counter',first='left',cut=false,replyOrder='forward'}) {
  const order=[first,...moveKeys.filter(key=>key!==first)];
  const opened=[],skipped=[],currentScores=[];
  let best=-Infinity,chosen;
  for(const key of order){
    const move=moves[key];
    let quality=move.estimate;
    if(depth===2){
      const positions=replyOrder==='forward'?[0,1]:[1,0];
      const seen=[];
      for(const [step,index] of positions.entries()){
        const score=move.replies[index];
        seen.push(score);
        opened.push(move.name+'の返し札'+score);
        if(cut&&Math.min(...seen)<=best){
          skipped.push(...positions.slice(step+1).map(position=>move.name+'の返し札'+move.replies[position]));
          break;
        }
      }
      quality=response==='friendly'?Math.max(...seen):Math.min(...seen);
    }
    currentScores.push([move.name,quality]);
    if(quality>best){
      best=quality;
      chosen=move.name;
    }
  }
  const secured=Math.min(...Object.values(moves).find(move=>move.name===chosen).replies);
  return {chosen,best,secured,currentScores,opened,skipped};
}
const gameReadings=({chosen,best,secured,currentScores})=>[
  ...currentScores,['選んだ陣',chosen],['選んだときの点の見込み',best],['相手に返されたときに残る点',secured],
];
const game=changingConditions([
  measurement('祭りの盤で、初めに左か右の陣を選びます。相手はあなたの点が低くなる返し手を選びます。こちらの点が高くなる方を相手が選ぶと見込んでいたら、何点残るでしょうか。',[
    ['response','相手が返す手の読み方',{friendly:'こちらの点が高くなる返しを見込む',counter:'こちらの点が低くなる返しを見込む'}],
  ],settings=>gameReadings(playBoard(settings)),[{response:'friendly'},{response:'counter'}],settings=>{
    const {chosen}=playBoard(settings);
    return colorGrid(moveKeys.map(key=>moves[key].name===chosen?gold:blue),2,
      '左は左の陣、右は右の陣。選んだ陣と返された後の点は下に表示します。',28);
  }),
  measurement('相手が返す前に札を読むのをやめると、左の陣の仮の点は2、右の陣は6です。返し手まで読み、仮の点と、相手が返した後の点を比べましょう。',[
    ['depth','何手先まで見るか',{1:'自分が置く一手まで',2:'相手の返し手まで'}],
  ],({depth})=>gameReadings(playBoard({depth:Number(depth)})),[{depth:1},{depth:2}]),
  measurement('左の陣で4点残ると分かりました。右の陣の返し手に3があれば、相手はもう3点にできます。全部の札を見るときと、選ぶ陣が変わらない札を飛ばすときを、始める陣や返し札の順を変えて試します。',[
    ['first','先に見る陣',{left:'左の陣',right:'右の陣'}],
    ['cut','もう選ぶ陣が変わらないとき',{all:'残りも全部見る',skip:'残りの返し札を飛ばす'}],
    ['replyOrder','各陣で返し札を開く順',{forward:'表の一枚目から',reverse:'表の二枚目から'}],
  ],({first,cut,replyOrder})=>{
    const {chosen,best,opened,skipped}=playBoard({first,cut:cut==='skip',replyOrder});
    return [['開いた返し札',opened.join('、')],['飛ばした札',skipped.join('、')||'なし'],
      ['開いた枚数',opened.length+'枚'],['選んだ陣',chosen+'、残る点'+best]];
  },[{first:'left',cut:'all',replyOrder:'forward'},{first:'left',cut:'skip',replyOrder:'forward'},
    {first:'right',cut:'skip',replyOrder:'forward'},{first:'left',cut:'skip',replyOrder:'reverse'}]),
]);

export const workshopLimitedSearchExperiments={
  'workshop-search-again-when-the-small-workbench-fills':workbench,
  'workshop-prune-the-reply-that-cannot-change-the-game-choice':game,
};
