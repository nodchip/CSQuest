import {changingConditions,measurement} from './workshop-measurements.js';
import {colorGrid} from './workshop-graphics-experiments.js';

const dark=[39,50,64],blue=[113,171,222],red=[217,111,93],gold=[224,179,99];
const heights={A:4,B:2,C:3,D:0,E:1};
const ridge={A:['B'],B:['A','C'],C:['B','D'],D:['C'],E:['B','C']};
function walkRidge({mode,spur='plain'}) {
  const walked=['A'];
  while(walked.length<8&&walked.at(-1)!=='D'){
    const here=walked.at(-1);
    const neighbors=here==='B'&&spur==='side'?[...ridge[here],'E']:ridge[here];
    const options=neighbors.filter(place=>mode==='lower'?heights[place]<heights[here]:mode!=='memory'||place!==walked.at(-2));
    const next=options.sort((a,b)=>heights[a]-heights[b])[0];
    if(!next)break;
    walked.push(next);
  }
  return walked;
}
const policies={lower:'負担が下がる隣にだけ進む',free:'隣で一番軽い場所へ進む',memory:'直前の場所にはすぐ戻らない'};
const ruleField=['mode','次へ進む決まり',policies];
const walkReadings=walked=>[['歩いた順',walked.join(' → ')],['最後の場所',walked.at(-1)+': 負担'+heights[walked.at(-1)]]];
const relief={
  ridge:{east:4,west:4,north:3,south:3,center:4},
  saddle:{east:1,west:1,north:-1,south:-1,center:0},
  bowl:{east:1,west:1,north:1,south:1,center:0},
};
const shapes={ridge:'広い尾根',saddle:'峠のくぼみ',bowl:'四方が高い谷'};
const terrain=changingConditions([
  measurement('AからDまでつながる道で、荷を運ぶ負担を調べます。Aは4、Bは2、Cは3、Dは0です。隣へ進む決まりを変えて、Bの先まで行けるか試しましょう。',[
    ruleField,
  ],settings=>walkReadings(walkRidge(settings)),[{mode:'lower'},{mode:'free'}],settings=>{
    const walked=walkRidge(settings);
    return colorGrid(['A','B','C','D'].map(place=>place===walked.at(-1)?gold:walked.includes(place)?blue:dark),4,
      '左からA、B、C、D。歩いた順と止まった場所は下に表示します。',24);
  }),
  measurement('石を置いた真ん中から、東西と南北に一歩ずつ進みます。一方の向きだけを見た場合と、両方を見た場合で、下れる方向の見え方を比べよう。',[
    ['site','測る場所',shapes],['bearing','測る方向',{east:'東と西',both:'東西と南北'}],
  ],({site,bearing})=>{
    const {center,...nearby}=relief[site];
    return [['真ん中の高さ',center],...Object.entries(nearby).slice(0,bearing==='east'?2:4)
      .map(([key,value])=>[{east:'東',west:'西',north:'北',south:'南'}[key],value>center?'上がった':value<center?'下がった':'同じ高さだった'])];
  },[{site:'ridge',bearing:'both'},{site:'saddle',bearing:'east'},{site:'saddle',bearing:'both'},{site:'bowl',bearing:'both'}]),
  measurement('Bから負担1の脇道Eへ入れるようになりました。Eの先はBとCです。いつも隣の軽い方へ進むと、BとEを行き来します。来た場所へすぐ戻らないとどうなるか、足跡を比べます。',[
    ruleField,
  ],settings=>walkReadings(walkRidge({...settings,spur:'side'})),[{mode:'free'},{mode:'memory'}]),
]);

const routeGraph={S:[['A',1],['B',2],['C',1]],A:[['X',1]],B:[['M',1]],C:[['N',3]],M:[['G',1]],N:[['G',4]]};
const routeEstimate={S:0,A:1,B:2,C:4,X:0,M:1,N:2,G:0};
const estimateGraph={S:[['A',2],['B',1]],A:[['G',6]],B:[['C',2]],C:[['G',2]]};
const estimateValues={S:5,A:1,B:3,C:2,G:0};
const samePlace={S:[['A',1],['B',2]],A:[['M',5]],B:[['M',1]],M:[['G',1]]};
function prioritySearch(graph,start,goal,estimate={},policy='sum') {
  const queue=[{place:start,cost:0,path:[start]}],best=new Map([[start,0]]),expanded=[];
  const rank=row=>policy==='estimate'?(estimate[row.place]??0):row.cost+(estimate[row.place]??0);
  while(queue.length){
    queue.sort((a,b)=>rank(a)-rank(b));
    const state=queue.shift();
    if(state.cost!==best.get(state.place))continue;
    if(state.place===goal)return {...state,expanded};
    expanded.push(state.place);
    for(const [place,price] of graph[state.place]??[]){
      const cost=state.cost+price;
      if(best.has(place)&&(policy==='first'||cost>=best.get(place)))continue;
      best.set(place,cost);
      queue.push({place,cost,path:[...state.path,place]});
    }
  }
  return {path:[],expanded};
}
function beamSearch(width) {
  let frontier=[{place:'S',cost:0,path:['S']}];
  const expanded=[];
  while(frontier.length){
    const reached=frontier.find(row=>row.place==='G');
    if(reached)return {...reached,expanded};
    expanded.push(...frontier.map(row=>row.place));
    frontier=frontier.flatMap(({place,cost,path})=>(routeGraph[place]??[])
      .map(([target,price])=>({place:target,cost:cost+price,path:[...path,target]})))
      .sort((a,b)=>routeEstimate[a.place]-routeEstimate[b.place]).slice(0,width);
  }
  return {path:[],expanded};
}
function twoDirections(reverse) {
  const incoming={};
  for(const [from,roads] of Object.entries(routeGraph)){
    for(const [to] of roads)(incoming[to]??=[]).push([from]);
  }
  const maps=[routeGraph,reverse?incoming:routeGraph];
  const seen=[new Map([['S',['S']]]),new Map([['G',['G']]])];
  const frontier=[['S'],['G']];
  const visits=[[],[]];
  while(frontier.every(side=>side.length)){
    for(let side=0;side<2;side++){
      const next=[];
      for(const here of frontier[side]){
        visits[side].push(here);
        for(const [there] of maps[side][here]??[]){
          if(seen[side].has(there))continue;
          const path=[...seen[side].get(here),there];
          seen[side].set(there,path);
          if(seen[1-side].has(there)){
            const [fromStart,fromGoal]=seen.map(visited=>visited.get(there));
            return {visits,path:[...fromStart,...fromGoal.toReversed().slice(1)]};
          }
          next.push(there);
        }
      }
      frontier[side]=next;
    }
  }
  return {visits,path:[]};
}
const chainNames={S:'出発',A:'赤い橋',B:'青い橋',C:'林',X:'行き止まり',M:'休み場',N:'坂の上',G:'到着'};
const chain=nodes=>nodes.map(node=>chainNames[node]).join(' → ');
function pathReadings({path,cost,expanded}) {
  return [['調べた場所',chain(expanded)],['着いた道',path.length?chain(path):'行き先まで届かなかった'],
    ['かかった費用',path.length?cost:'数えられない']];
}
const routeSearch=changingConditions([
  measurement('休み場へ向かう道が二本あります。赤い橋まで1、そこから休み場まで5。青い橋まで2、そこから休み場まで1です。赤い橋を先に調べたあと、休み場の札を差し替えるか試しましょう。',[
    ['notes','同じ場所の札',{first:'初めに見つけた道を札に残す',replace:'安く着ける道が見つかったら札を差し替える'}],
  ],({notes})=>pathReadings(prioritySearch(samePlace,'S','G',{},notes==='first'?'first':'sum')),
  [{notes:'first'},{notes:'replace'}],({notes})=>{
    const {path}=prioritySearch(samePlace,'S','G',{},notes==='first'?'first':'sum');
    return colorGrid(['S','A','B','M','G'].map(place=>path.includes(place)?blue:dark),5,
      '左から出発、赤い橋、青い橋、休み場、到着。通った場所と費用は下に表示します。',21);
  }),
  measurement('赤い橋の先は行き止まりです。道を一歩調べるごとに、着くまでが近そうな札を一枚だけ残す方法と、二枚残す方法を比べます。札を捨てず、ここまで払った分も足して順に調べる方法も試しましょう。',[
    ['limit','机に残す候補',{one:'一歩ごとに一枚',two:'一歩ごとに二枚',all:'札を捨てず、払った分も足す'}],
  ],({limit})=>pathReadings(limit==='all'?prioritySearch(routeGraph,'S','G',routeEstimate):beamSearch(limit==='one'?1:2)),
  [{limit:'one'},{limit:'two'},{limit:'all'}]),
  measurement('行き先の側からも道を探します。この地図の矢印は一方通行です。行き先からは、矢印が向かう方へ進む場合と、こちらへ来る矢印を手前へたどる場合を試します。ここでは費用を使わず、道の本数を数えます。',[
    ['back','行き先からたどる向き',{out:'こちらから出る矢印へ進む',incoming:'こちらへ来る矢印を手前へたどる'}],
  ],({back})=>{
    const {visits,path}=twoDirections(back==='incoming');
    return [['出発から調べた場所',chain(visits[0])],['行き先から調べた場所',chain(visits[1])],
      ['つながった道',path.length?chain(path):'二つの調べ方が出会わなかった'],['道の本数',path.length?path.length-1:'数えられない']];
  },[{back:'out'},{back:'incoming'}]),
]);

const grid={
  A1:[['A2',1],['B1',1]],A2:[['A1',1],['A3',1]],A3:[['A2',1],['B3',1]],
  B1:[['A1',1],['C1',1]],B3:[['A3',1],['C3',1]],C1:[['B1',1],['C2',1]],C2:[['C1',1],['C3',1]],C3:[['B3',1],['C2',1]],
};
const estimateMode=['marks','道が残っている分の見積もり',{first:'最初に書いた目印の数',high:'青い橋だけ目印の数を多く書く'}];
const estimates=mode=>mode==='high'?{...estimateValues,B:9}:estimateValues;
const informedSearch=changingConditions([
  measurement('縦横にだけ一歩ずつ進める道を作ります。入口から到着まで、横に二つ、縦に一つ離れています。斜めには進めません。途中に柵も置いてみて、地図で数えた歩数を実際に必要な歩数と比べましょう。',[
    ['fence','道の柵',{middle:'中央の区画だけ閉じる',top:'中央と右上の区画を閉じる'}],
    ['by','見積もりで数える歩数',{direct:'縦と横の分を足す',detour:'柵の分として最初から二歩多く足す'}],
  ],({fence,by})=>{
    const graph=fence==='middle'?grid:{...grid,A2:[['A1',1]],B3:[['C3',1]]};
    const result=prioritySearch(graph,'A1','B3');
    const expected=3+(by==='detour'?2:0);
    return [['見積もる歩数',expected],['実際に着く歩数',result.cost??'道がつながっていなかった'],
      ['見積もりは実際を超えたか',result.cost===undefined?'着く道がなかった':expected>result.cost?'実際より多かった':'実際を超えなかった']];
  },[{fence:'middle',by:'direct'},{fence:'middle',by:'detour'},{fence:'top',by:'direct'}],({fence})=>
    colorGrid(['A1','A2','A3','B1','B2','B3','C1','C2','C3'].map(place=>place==='B2'||(fence==='top'&&place==='A3')?red:
      ['A1','B3'].includes(place)?gold:blue),3,'入口は左上、到着は右端の真ん中。中央などには柵があり、縦と横にだけ進みます。',22)),
  measurement('赤い橋からなら着くまでの見積もりが少なく見えます。ただし、ここまで払った分と最後の道の費用は別です。二つを足す場合と、残りの見積もりだけならどう進むか比べます。青い橋だけ高く書く場合も試します。',[
    estimateMode,
    ['method','候補を調べる順',{sum:'払った費用と残りの見積もりを足す',estimate:'残りの見積もりだけを見る'}],
  ],({marks,method})=>pathReadings(prioritySearch(estimateGraph,'S','G',estimates(marks),method)),
  [{marks:'first',method:'sum'},{marks:'first',method:'estimate'},{marks:'high',method:'sum'}]),
  measurement('見積もりと実際に残っている費用を、場所ごとに照らします。次の場所へ進んだだけで、払う分より見積もりが大きく下がったところも調べましょう。',[
    estimateMode,
  ],({marks})=>{
    const values=estimates(marks);
    const tooHigh=Object.keys(values).filter(place=>values[place]>prioritySearch(estimateGraph,place,'G').cost);
    const steep=Object.entries(estimateGraph).flatMap(([from,roads])=>roads.filter(([to,price])=>values[from]>price+values[to])
      .map(([to])=>chain([from,to])));
    return [['実際より高い見積もり',tooHigh.length?chain(tooHigh):'一つもなかった'],
      ['一歩の費用より見積もりが下がった道',steep.join('、')||'一つもなかった']];
  },[{marks:'first'},{marks:'high'}]),
]);

export const workshopPathSearchExperiments={
  'workshop-walk-past-the-first-valley-to-check-the-rest-of-the-ridge':terrain,
  'workshop-keep-two-route-candidates-until-the-searches-meet':routeSearch,
  'workshop-choose-a-distance-estimate-that-will-not-hide-a-cheaper-path':informedSearch,
};
