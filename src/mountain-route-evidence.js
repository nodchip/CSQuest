import {advanceFloydMatrix} from './floyd-workshop.js';
import {negativeEdges} from './negative-paths.js';
import {createRouteSearch,reconstructRoute,settlePlace} from './routes.js';

const names=['S','A','B','G','Z'];
const positiveEdges=[['S','A',5],['S','B',1],['B','A',2],['A','G',2],['B','G',8],['S','G',10]];
const rewardEdges=[...Object.values(negativeEdges).map(({from,to,cost})=>[from,to,cost]),['Z','G',6]];
const signed=value=>value<0?`−${-value}`:String(value);
const signposts=edges=>edges.map(([from,to,cost])=>`${from}→${to} は ${signed(cost)}`).join('、');
export const mountainPositiveRoads=signposts(positiveEdges);
export const mountainRewardRoads=signposts(rewardEdges);
export const mountainStopCards=['S 出発地','A 峠','B 泉','G 山の村','Z 小屋'];
export const mountainRouteCards=['G 山の村','A 峠','B 泉','S 出発地'];
export const mountainFloydCards=[
 'S→G の最短費用は３で、S→B→A→G と進む',
 'S→G の最短費用は４で、S→A→G と進む',
 'S から Z へは着けない',
 'Z→G は費用６で進める',
 '費用が負になる道が１本でもあれば、すべての経路の最小値がなくなる',
];
export const mountainCycleCards=[
 'S→G は、B と A の往復を繰り返すと費用を下げ続けられる',
 'Z→G は、B と A の往復の影響を受けず、最小費用は６',
 'S→Z は、到着できる道がない',
 '道の表に数が載っていれば、その値がすべて最小費用になる',
 '費用が負になる循環が一つあれば、どの出発地・目的地も最小費用を持たない',
];

export function planRoadDistances(vertices,edges){
 const index=new Map(vertices.map((place,i)=>[place,i]));
 let distances=vertices.map((_,i)=>vertices.map((_,j)=>i===j?0:Infinity));
 let next=vertices.map(()=>vertices.map(()=>null));
 for(const [from,to,cost] of edges){
  const i=index.get(from),j=index.get(to);
  if(cost<distances[i][j]){distances[i][j]=cost;next[i][j]=j;}
 }
 const stages=[];
 for(const [k,via] of vertices.entries()){
  const before=distances,previousNext=next;
  next=previousNext.map(row=>[...row]);
  distances=advanceFloydMatrix(before,k);
  const changes=[];
  for(let i=0;i<vertices.length;i++)for(let j=0;j<vertices.length;j++){
   if(distances[i][j]<before[i][j]){
    next[i][j]=previousNext[i][k];
    changes.push({from:vertices[i],to:vertices[j],cost:distances[i][j]});
   }
  }
  stages.push({via,changes});
 }
 const negative=distances.flatMap((row,i)=>row[i]<0?[i]:[]);
 return {stages,result(from,to){
  const i=index.get(from),j=index.get(to);
  const cost=distances[i][j];
  if(negative.some(k=>distances[i][k]!==Infinity&&distances[k][j]!==Infinity))return {kind:'unbounded'};
  if(cost===Infinity)return {kind:'unreachable'};
  const path=[from];
  for(let current=i;current!==j;){
   current=next[current][j];
   if(current===null||path.length>=vertices.length)throw new Error('経路の復元に失敗しました。');
   path.push(vertices[current]);
  }
  return {kind:'finite',cost,path};
 }};
}

function simulateSettlements(edges,plan){
 const graph=Object.fromEntries(names.map(name=>[name,{}]));
 for(const [from,to,weight] of edges)graph[from][to]=weight;
 let state=createRouteSearch(graph);
 const rows=[];
 for(const place of plan){
  if(state.status!=='playing'||state.settled.includes(place))return {state,rows,failed:true};
  if(!place||state.distances[place]===null){rows.push(`${place??'この地点'} に届く候補がまだありません。`);return {state,rows,failed:true};}
  const next=settlePlace(state,place,graph);
  rows.push(next.message);
  if(next.settled.length===state.settled.length)return {state,rows,failed:true};
  state=next;
 }
 return {state,rows,failed:false};
}

const correctStops=['S','B','A','G'];
const pathText=path=>path.join('→');
const matches=(selected,expected)=>selected.length===expected.length&&expected.every(n=>selected.includes(n));
const outcome=(from,to,trial)=>{
 const result=trial.result(from,to),pair=`${from}→${to}`;
 if(result.kind==='finite')return `${pair} は最小費用 ${signed(result.cost)}。道順 ${pathText(result.path)}。`;
 return result.kind==='unbounded'?`${pair} は費用を下げ続けられます。`:`${pair} は到着できません。`;
};

export function runMountainSettlements(selection){
 const {state,rows,failed}=simulateSettlements(positiveEdges,selection.map(i=>names[i]));
 const ok=!failed&&state.status==='found';
 return {ok,lines:[...rows,ok?`目的地 G の最短時間は ${state.distances.G} 分です。`:'いま分かっている時間が一番小さい地点を、次に確定します。']};
}

export function runMountainPredecessors(selection){
 const {state}=simulateSettlements(positiveEdges,correctStops);
 const path=reconstructRoute(state,'G'),backward=[...path].reverse();
 const chosen=selection.map(i=>['G','A','B','S'][i]);
 return {ok:chosen.length===backward.length&&backward.every((place,i)=>chosen[i]===place),lines:[
  'より早い道が見つかるたび、時間と一緒に、直前の地点を書き換えます。',
  `到着地から控えをたどると ${pathText(backward)}。これを逆に読むと、出発地からの道順は ${pathText(path)} になります。`,
 ]};
}

export function runMountainFloyd(selection){
 const trial=planRoadDistances(names,rewardEdges);
 const greedy=simulateSettlements(rewardEdges,['S','A','G']);
 const changes=trial.stages.flatMap(({via,changes})=>changes.filter(({from,to})=>from==='S'&&to==='G').map(({cost})=>`${via} を経由できるようにすると S→G の候補費用が ${cost} になります。`));
 return {ok:matches(selection,[0,2,3]),lines:[
  ...changes,outcome('S','G',trial),outcome('S','Z',trial),outcome('Z','G',trial),
  `小さい候補から確定する手順を負の辺のある地図でそのまま使うと、G を費用 ${greedy.state.distances.G} で早く確定してしまいます。`,
  '全地点の表には、より安い道を採用するたび、その道の最初の行き先も写しておきます。',
 ]};
}

export function runMountainFloydCycle(selection){
 const trial=planRoadDistances(names,[...rewardEdges,['A','B',1]]);
 return {ok:matches(selection,[0,1,2]),lines:[
  'B→A の返礼は −4、A→B の費用は１。１周すると、費用が３下がります。',
  outcome('S','G',trial),outcome('Z','G',trial),outcome('S','Z',trial),
  '表の対角の値が負なら、出発地に戻る道で費用が下がります。出発地からその循環へ行けて、そこから目的地へ行ける組に影響します。',
 ]};
}
