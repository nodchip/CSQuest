import {roadComponents} from './bridges.js';
import {planRoadDistances} from './mountain-route-evidence.js';
import {primCrossing} from './prim-tree.js';

const villages=['A','B','C','D'];
const connections=[['AB',2],['AC',2],['BC',1],['BD',4],['CD',4],['AD',5]];
const separated=[...connections.slice(0,3),['DE',3]];
const list=items=>items.join('・')||'なし';
const edgeLabel=([id,cost])=>`${id[0]}—${id[1]} の費用 ${cost}`;
export const mountainTreeCards=connections.map(edgeLabel);
export const mountainTreeMap=mountainTreeCards.join('、');
export const mountainSeparateMap=separated.map(edgeLabel).join('、');
export const mountainTreeCompareCards=[
 '全部の集落をつなぐ建設費の最小は７で、A—D の直通路は選ばない',
 'A から D だけを最短で移動するなら、費用５の直通路を使う',
 '最小全域木を選べば、どの２地点の間の移動も必ず最短になる',
];
export const mountainForestCards=[
 'A からプリム法を始めると、A・B・C をつないだところで伸ばせる辺がなくなる',
 'クラスカル法で別々の集落の集まりも扱うと、A・B・C と D・E をそれぞれつなぐ森になる',
 '費用が最小の辺を選び続ければ、地図にない辺で２つの集まりをつなげる',
];

const roadPairs=chosen=>chosen.map(([id])=>({a:id[0],b:id[1]}));
function possibleEdges(vertices,connections,chosen,visited){
 if(visited)return {eligible:primCrossing(connections,visited),cycles:[]};
 const groups=roadComponents(vertices,roadPairs(chosen));
 const others=connections.filter(edge=>!chosen.includes(edge));
 const closesLoop=([id])=>groups.some(group=>group.includes(id[0])&&group.includes(id[1]));
 return {eligible:others.filter(edge=>!closesLoop(edge)),cycles:others.filter(closesLoop)};
}

// The simulator logs all cheapest eligible choices, so ties can be tried in either order.
export function traceMountainTree(vertices,edges,start,plan=null){
 const chosen=[],steps=[],visited=start===null?null:new Set([start]);
 let problem=null;
 while(plan===null||chosen.length<plan.length){
  const {eligible,cycles}=possibleEdges(vertices,edges,chosen,visited);
  const minimum=Math.min(...eligible.map(([,cost])=>cost));
  if(!eligible.length)break;
  const cheapest=eligible.filter(([,cost])=>cost===minimum);
  const edge=plan===null?cheapest[0]:cheapest.find(([id])=>id===plan[chosen.length]);
  const options=cheapest.map(([id])=>id);
  if(!edge){problem={attempted:plan[chosen.length],options,cycle:cycles.some(([id])=>id===plan[chosen.length])};break;}
  const [id]=edge;
  steps.push({id,options});
  chosen.push(edge);
  visited?.add(id[0]);
  visited?.add(id[1]);
 }
 return {chosen,steps,problem,groups:roadComponents(vertices,roadPairs(chosen)),visited:[...(visited??[])],
  total:chosen.reduce((total,[,cost])=>total+cost,0)};
}

function runTree(selection,start){
 const trial=traceMountainTree(villages,connections,start,selection.map(i=>connections[i]?.[0]));
 const ok=trial.groups.length===1&&selection.length===villages.length-1;
 const lines=trial.steps.map(({id,options})=>`費用が最小の候補 ${list(options)} から ${id} を選びました。`);
 if(trial.problem){
  const {attempted,options,cycle}=trial.problem;
  const diagnosis=cycle?`${attempted} はすでにつながった集落の間に輪を作ります。`:`${attempted} はこの段階では選べません。`;
  lines.push(`${diagnosis} 費用が最小の候補は ${list(options)} です。`);
 }else if(ok){
  lines.push(`選んだ道 ${list(trial.chosen.map(([id])=>id))}。すべての集落がつながりました。総建設費 ${trial.total}。`);
  if(start===null)lines.push('同じ集まりの二地点を結ぶ道は、費用が安くても見送ります。別々の集まりを結ぶ候補に進みます。');
 }else lines.push('つながっていない集落が残っています。');
 return {ok,lines};
}

export const runMountainPrim=selection=>runTree(selection,'A');
export const runMountainKruskal=selection=>runTree(selection,null);
const doubleRoads=edges=>edges.flatMap(([id,cost])=>[[id[0],id[1],cost],[id[1],id[0],cost]]);
const isPair=(selection,a,b)=>selection.length===2&&selection.includes(a)&&selection.includes(b);

export function runMountainTreeCompare(selection){
 const prim=traceMountainTree(villages,connections,'A');
 const another=traceMountainTree(villages,connections,'A',['AC','BC','CD']);
 const treeRoute=planRoadDistances(villages,doubleRoads(prim.chosen)).result('A','D');
 const fullRoute=planRoadDistances(villages,doubleRoads(connections)).result('A','D');
 return {ok:isPair(selection,0,1),lines:[
  `木の例 ${list(prim.chosen.map(([id])=>id))} と ${list(another.chosen.map(([id])=>id))} は、どちらも総建設費が ${prim.total} です。`,
  `最初の木の中で A から D へ進むと ${treeRoute.path.join('→')} で費用 ${treeRoute.cost}。全候補なら ${fullRoute.path.join('→')} で費用 ${fullRoute.cost}。`,
  'ここでは建設費と移動費に同じ数字を使っています。建設費の合計を小さくする方法と、２地点の移動費を小さくする方法では、何を足すかが違います。',
 ]};
}

export function runMountainTreeForest(selection){
 const vertices=[...villages,'E'];
 const prim=traceMountainTree(vertices,separated,'A');
 const forest=traceMountainTree(vertices,separated,null);
 return {ok:isPair(selection,0,1),lines:[
  `A から広げると ${list(prim.visited)} がつながり、木の内外をつなぐ道がなくなります。`,
  `別々につなぐと ${forest.groups.map(list).join(' と ')} の二つの木になります。総建設費 ${forest.total}。`,
  'すべてを一つの木にするには各集落をたどれる地図が必要です。分断された地図でも、連結した集まりごとに費用を最小にできます。これを最小全域森といいます。',
 ]};
}
