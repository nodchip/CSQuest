import {dbArchDirect} from './parallel-db-architecture.js';
import {combinePairs,pairFor,pairMean} from './parallel-average.js';

export const scanAssignmentCards=['１・３・５頁と２・４・６頁に分ける','両方が１〜６頁を読む','１人目は１〜３頁、２人目は３〜５頁を読む'];
export const gatherMeanCards=['担当ごとの平均を足して２で割る','担当ごとの合計と件数を合わせてから割る','件数の多い担当の平均を使う'];
export const shuffleJoinCards=['同じ配送番号を両方の台帳で同じ担当に集める','台帳を棚から移さず、各担当の手元だけで照合する','両方の台帳の全件を各担当に渡し、全ての結果を合わせる'];
export const skewJoinCards=['今の振り分けを使い続ける','集中した番号の荷物札だけを分け、対応する受取札を両方へ渡す','荷物札と受取札の両方を分け、同じ机に届いた札だけを照合する'];
export const architectureCards=['共有メモリ','共有ディスク','共有なし'];
export const scheduleCards=['１頁だけの日に２人で進める','６頁の日に２人で進める','どちらの日も１人で進める'];

const pages=[[2,6],[1,2],[8,1],[1,2],[10,13],[1,9]];
const pageAssignments=[
 [[0,2,4],[1,3,5]],
 [[0,1,2,3,4,5],[0,1,2,3,4,5]],
 [[0,1,2],[2,3,4]],
];

export function parallelPageQuery(method){
 return pageAssignments[method].map(assigned=>{
  const selected=assigned.flatMap(page=>pages[page].filter(weight=>weight>=8));
  return {pages:assigned.map(page=>page+1),selected,...pairFor(selected)};
 });
}

export function compareShelfSchedule(pages){
 const startupAndGather=2;
 return {serial:pages,parallel:Math.ceil(pages/2)+startupAndGather};
}

function makeShelfRows(shelves,prefix){
 let id=0;
 return shelves.map(rowKeys=>rowKeys.map(key=>({key,id:prefix+(++id)})));
}
const originalLeft=makeShelfRows([[1,1,2],[3,3,4]],'L');
const originalRight=makeShelfRows([[3,4,4],[1,1,2]],'R');
const skewLeft=makeShelfRows([[1,1,1,1,2]],'L')[0];
const skewRight=makeShelfRows([[1,1,1,1,2]],'R')[0];

function partition(rows,chooseShelf){
 const shelves=[[],[]];
 rows.forEach((row,index)=>{shelves[chooseShelf(row,index)].push(row);});
 return shelves;
}

function localHashJoin(left,right){
 const entries=new Map();
 for(const row of left){
  if(!entries.has(row.key))entries.set(row.key,[]);
  entries.get(row.key).push(row);
 }
 return right.flatMap(row=>(entries.get(row.key)??[]).map(leftRow=>leftRow.id+'・'+row.id));
}

function localJoinResults(left,right){
 return left.map((rows,shelf)=>({
  left:rows.length,right:right[shelf].length,pairs:localHashJoin(rows,right[shelf]),
 }));
}

export function parallelShelfJoin(method){
 const chooseShelf=row=>row.key%2;
 const left=originalLeft.flat(),right=originalRight.flat();
 const choices=[
  [partition(left,chooseShelf),partition(right,chooseShelf)],
  [originalLeft,originalRight],
  [[left,left],[right,right]],
 ];
 const moved=[originalLeft,originalRight].reduce((sum,shelves)=>sum+
  shelves.reduce((total,rows,shelf)=>total+rows.filter(row=>chooseShelf(row)!==shelf).length,0),0);
 return {workers:localJoinResults(...choices[method]),sent:[moved,0,left.length+right.length][method]};
}

export function parallelSkewJoin(method){
 const onKey=row=>row.key%2;
 const splitHot=(row,index)=>row.key===1?index%2:onKey(row);
 const left=partition(skewLeft,method===0?onKey:splitHot);
 const right=method===1?left.map((_,shelf)=>skewRight.filter(row=>row.key===1 || onKey(row)===shelf)):
  partition(skewRight,method===0?onKey:splitHot);
 return localJoinResults(left,right);
}

const oneCard={ok:false,lines:['試す札を１枚選びましょう。']};
const numberOfPairs=workers=>workers.reduce((count,worker)=>count+worker.pairs.length,0);
const joinReport=workers=>workers.map((worker,id)=>
 '担当 '+(id+1)+'。荷物 '+worker.left+' 行、受取 '+worker.right+' 行から '+worker.pairs.length+' 組。');
export function runPageAssignment(choice){
 if(choice.length!==1)return oneCard;
 const [index]=choice,workers=parallelPageQuery(index);
 return {ok:index===0,lines:[
  ...workers.map((worker,id)=>'担当 '+(id+1)+'。'+worker.pages.join('・')+' 頁を読み、８以上が '+
   (worker.selected.join('・')||'なし')+'。'),
  '並列走査では、担当を分けて各頁をちょうど一度読みます。結果を合わせると、全体を一人で読んだときと同じ行がそろいます。',
 ]};
}

export function runGatherMean(choice){
 if(choice.length!==1)return oneCard;
 const parts=parallelPageQuery(0),merged=combinePairs(...parts),means=parts.map(pairMean);
 const outputs=[pairMean(pairFor(means)),pairMean(merged),means[0]];
 return {ok:choice[0]===1,lines:[
  '担当１は合計 '+parts[0].sum+'・件数 '+parts[0].count+'。担当２は合計 '+parts[1].sum+'・件数 '+parts[1].count+'。',
  '選んだ集計は '+outputs[choice[0]].toFixed(2)+'。全体では '+merged.sum+' を '+merged.count+' で割って '+pairMean(merged)+' です。',
  '担当によって件数が違うときは、平均だけを持ち寄ると元の件数が分かりません。合計と件数の２つを送り、集めた先で平均を出します。',
 ]};
}

export function runShuffleJoin(choice){
 if(choice.length!==1)return oneCard;
 const [index]=choice,{workers,sent}=parallelShelfJoin(index);
 return {ok:index===0,lines:[
  ...joinReport(workers),
  '机の間で送った札は '+sent+' 枚、結果は合計 '+numberOfPairs(workers)+' 組です。',
  '両方を同じ規則で振り分けると、同じ番号が一つの机に集まります。各担当が手元でハッシュ結合し、全員の結果を合わせます。',
  '手元だけを見ると他の机にある一致を逃します。両表の全体を全員へ送って合わせると同じ組を重複して返します。',
 ]};
}

export function runSkewJoin(choice){
 if(choice.length!==1)return oneCard;
 const [index]=choice,workers=parallelSkewJoin(index),baseline=parallelSkewJoin(0);
 return {ok:index===1,lines:[
  ...joinReport(workers),
  '結果は合計 '+numberOfPairs(workers)+' 組。元のいちばん忙しい担当は '+Math.max(...baseline.map(w=>w.pairs.length))+' 組を出します。',
  '荷物札を分けても、同じ番号の受取札を両方で参照できれば、各荷物はすべての受取札と一度ずつ組になります。',
  '受取札も別々に分けると、異なる机に行った札同士の一致が失われます。受取札の写しには配送の手間がかかります。',
 ]};
}

export function runShelfArchitecture(choice){
 if(choice.length!==1)return oneCard;
 const arrangements=['memory','disk','nothing'];
 return {ok:choice[0]===1,lines:[
  '選んだ構成 '+architectureCards[choice[0]]+'。',
  ...arrangements.map((arrangement,index)=>architectureCards[index]+'。他の担当のメモリに'+
   (dbArchDirect(arrangement,'memory')?'直接届く':'直接届かない')+'。共通の保存棚に'+
   (dbArchDirect(arrangement,'disk')?'直接届く':'直接届かない')+'。'),
  '別々のメモリを使いながら同じ台帳を読むなら共有ディスクです。共有なしでは、必要な札をネットワークで渡します。',
 ]};
}

export function runShelfSchedule(choice){
 if(choice.length!==1)return oneCard;
 const small=compareShelfSchedule(1),large=compareShelfSchedule(6);
 return {ok:choice[0]===1,lines:[
  '１頁なら１人で '+small.serial+' 刻、２人で '+small.parallel+' 刻。',
  '６頁なら１人で '+large.serial+' 刻、２人で '+large.parallel+' 刻。',
  '同時に作業すると読取りは一番多く担当した人の時間で決まります。分担の準備と結果を集める時間も足します。',
 ]};
}
