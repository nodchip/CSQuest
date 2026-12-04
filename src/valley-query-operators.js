import {externalBudget} from './external-budget.js';
import {createExternalTrial,externalHeads,externalTrialAct} from './external-sort.js';
import {createMergeJoinLab,mergeJoinDone,mergeJoinLabAct,mergeLeft,mergeRight} from './merge-join-lab.js';

export const externalOperatorCards=[
 '初めだけ机の3頁ずつを整列。併合では1頁を出力用に取り、2列ずつを合わせる',
 '初めに机の3頁ずつを整列し、併合でも3列全部の先頭に机を使う',
 '先に全部を机に乗せて並べ、最後に3頁ずつ保存する',
];
export const sortCostCards=[
 '最初は3列、併合は1回、読み書きは合計48頁',
 '最初は4列、併合は1回、読み書きは合計24頁',
 '最初は3列、併合は2回、読み書きは合計72頁',
];
export const projectionOperatorCards=[
 '台帳から村番号だけを写し、同じ番号も受け取るたびに残す',
 '村番号を整列し、隣に同じ番号が並んだら1件だけ出力する',
 '元の順のまま読んで、隣り合った同じ番号だけを省く',
];
export const projectionCostCards=[
 '重複を残すと8頁。整列してから省くと40頁。ハッシュに収まれば8頁',
 '重複を残すと8頁。整列してから省くと32頁。ハッシュに収まれば8頁',
 '重複を残すと8頁。整列してから省くと8頁。ハッシュに収まれば40頁',
];
export const joinOperatorCards=[
 'ネステッドループ結合。左の1行ごとに右の全行を照合する',
 'ソートマージ結合。番号順の両側で先頭を比べ、同じ番号の組をすべて出す',
 'ハッシュ結合。片方を番号の印で桶に分け、もう片方から同じ桶を探して番号を照合する',
];
export const joinCountCards=[
 '2組。同じ番号の左と右を、1行ずつ対応させる',
 '4組。同じ番号でも、左と右のすべての組を出す',
 '1組。同じ番号からは何行あっても一つの組だけを出す',
];
export const ioOperatorCards=[
 'ブロック入れ子 40頁、2段階ハッシュ 40頁、整列済みマージ 40頁',
 'ブロック入れ子 124頁、2段階ハッシュ 120頁、整列済みマージ 40頁',
 'ブロック入れ子 124頁、2段階ハッシュ 80頁、整列済みマージ 120頁',
];
export const projectedVillages=['E','W','E','C','E','W'];

export function externalSortTrace(mode){
 let state=createExternalTrial(mode);
 const initialRuns=[];
 while(state.phase==='initial'){
  state=externalTrialAct(state,'sort').state;
  initialRuns.push(state.runs.at(-1));
 }
 while(state.phase==='merge'){
  const heads=externalHeads(state),min=Math.min(...heads.filter(value=>value!==null));
  state=externalTrialAct(state,'take:'+heads.indexOf(min)).state;
 }
 return {initialRuns,order:state.runs[0],merges:state.mergePasses,reads:state.reads,writes:state.writes};
}

export function queryProjection(index){
 const projected=[...projectedVillages];
 if(index===1)projected.sort();
 return index===0?projected:projected.filter((value,i)=>value!==projected[i-1]);
}

function nestedJoin(){
 const pairs=[];
 let comparisons=0;
 for(const left of mergeLeft)for(const right of mergeRight){
  comparisons++;
  if(left.key===right.key)pairs.push(left.id+'・'+right.id);
 }
 return {pairs,comparisons};
}
function sortedMerge(){
 let state=createMergeJoinLab();
 const trace=[];
 while(!mergeJoinDone(state)){
  const left=mergeLeft[state.left],right=mergeRight[state.right];
  const action=left.key===right.key?'match':left.key<right.key?'left':'right';
  const step=mergeJoinLabAct(state,action);
  state=step.state;
  trace.push(step.message);
 }
 return {pairs:state.output,comparisons:trace.length,trace};
}
function hashJoin(){
 const buckets=[[],[]];
 for(const left of mergeLeft)buckets[left.key%2].push(left);
 const pairs=[];
 let comparisons=0;
 for(const right of mergeRight)for(const left of buckets[right.key%2]){
  comparisons++;
  if(left.key===right.key)pairs.push(left.id+'・'+right.id);
 }
 return {pairs,comparisons,buckets};
}

export function queryJoin(index){
 return [nestedJoin,sortedMerge,hashJoin][index]();
}

export function queryOperatorCosts(leftPages=12,rightPages=28,buffers=5){
 const chunk=buffers-2;
 return {
  chunks:Math.ceil(leftPages/chunk),
  block:leftPages+Math.ceil(leftPages/chunk)*rightPages,
  grace:3*(leftPages+rightPages),
  sorted:leftPages+rightPages,
  unsorted:externalBudget(leftPages,buffers).io+externalBudget(rightPages,buffers).io+leftPages+rightPages,
 };
}

const needOne={ok:false,lines:['試す札を1枚選びましょう。']};
export function runExternalOperator(choice){
 if(choice.length!==1)return needOne;
 const [index]=choice,small=externalSortTrace('small'),large=externalSortTrace('large');
 return {ok:index===0,lines:[
  index===1?'3列の入力で3枠が埋まり、出力を置く枠がありません。':
   index===2?'8頁を同時には置けません。':'各回の併合に、出力用の枠を一つ確保します。',
  '机が3枠の場合。最初の列 ［'+small.initialRuns.map(values=>values.join('・')).join('］［')+'］。併合 '+small.merges+' 回、読み書き '+(small.reads+small.writes)+' 頁。',
  '机が4枠の場合。最初の列は '+large.initialRuns.length+' 本、併合 '+large.merges+' 回、読み書き '+(large.reads+large.writes)+' 頁。',
  'どちらの整列結果も '+small.order.join('・')+'。全部を書き出す模型では各回で全頁を1回読み、1回書きます。',
 ]};
}

export function runSortCost(choice){
 if(choice.length!==1)return needOne;
 const estimate=externalBudget(12,4);
 return {ok:choice[0]===0,lines:[
  '初めに4頁ずつを整列して '+estimate.runs+' 列にします。併合では3列の入力に1枠ずつ使い、残り1枠を出力に使います。',
  '併合は '+estimate.merges+' 回。最初の小さな列づくりと併合で、どちらも12頁を読み、12頁を書きます。合計 '+estimate.io+' 頁です。',
 ]};
}

export function runProjectionOperator(choice){
 if(choice.length!==1)return needOne;
 const [index]=choice,rows=queryProjection(index);
 return {ok:index===1,lines:[
  '元の村番号　'+projectedVillages.join('・')+'。選んだ結果　'+rows.join('・')+'。',
  '列だけを取り出すと元の行数を保ちます。整列すると同じ村が隣り合い、一つずつにできます。整列前に隣だけ比べると、離れた重複は消せません。',
  '重複を残すなら、結果を書き出す費用を除いて入力頁を一度ずつ読むだけです。整列して重複を除く場合は整列の読み書きが増えます。',
  '順序が不要で、異なる村番号だけがメモリに入るなら、見た番号をハッシュに記録して重複を省く方法もあります。',
 ]};
}

export function runProjectionCost(choice){
 if(choice.length!==1)return needOne;
 const pages=8,sort=externalBudget(pages,4);
 return {ok:choice[0]===0,lines:[
  '重複を残すなら入力の '+pages+' 頁を1回読みます。',
  '外部整列は '+sort.io+' 頁の読み書きが必要です。整列した列を別に保存してから読むので、さらに '+pages+' 頁を読み、合計は '+(sort.io+pages)+' 頁です。',
  '見た番号がすべて手元の振り分け表に収まり、順序が不要なら、追加の保存先を使わず入力の '+pages+' 頁を1回読みます。',
 ]};
}

export function runJoinOperator(choice,expected){
 if(choice.length!==1)return needOne;
 const [index]=choice,trial=queryJoin(index);
 const notes=[
  '4行と5行の全ての組を照合しました。番号の比較は '+trial.comparisons+' 回です。',
  '整列済みの台帳では先頭を比べて小さい側を進めます。'+trial.comparisons+' 段階で同じ番号の組を集めました。',
  '同じ桶の中で番号を照合し、'+trial.comparisons+' 回比べました。桶が同じでも元の番号は異なる場合があります。',
 ];
 return {ok:index===expected,lines:[
  '選んだ方法　'+joinOperatorCards[index]+'。',
  '見つかった組　'+trial.pairs.join(' ／ ')+'。',notes[index],
  ...(trial.trace??[]),
  '結合結果は3方式で同じです。整列の有無、使えるメモリと条件によって、かかる作業が変わります。',
 ]};
}

export function runJoinGroup(choice){
 if(choice.length!==1)return needOne;
 const [index]=choice,groups=queryJoin(1).pairs.slice(0,4);
 return {ok:index===1,lines:[
  '番号1の左は A・B、右は甲・乙。組は '+groups.join(' ／ ')+'。',
  '同じ番号を持つ行を片方ずつ集め、両側の全ての組を出します。この例は2行と2行なので4組です。',
 ]};
}

export function runOperatorCost(choice){
 if(choice.length!==1)return needOne;
 const {chunks,block,grace,sorted,unsorted}=queryOperatorCosts();
 return {ok:choice[0]===1,lines:[
  '左12頁・右28頁、メモリは5枠。結合結果の書出しは数えません。',
  'ブロック入れ子。入力と出力に1枠ずつ残し、左を3頁ずつ '+chunks+' 回に分けます。左12頁と、各回で右28頁を読むので '+block+' 頁。',
  '2段階ハッシュ。分割で両表40頁を読み書きし、桶どうしを結合するときに40頁をもう一度読むので '+grace+' 頁。',
  '整列済みマージは、両側の各頁を1回読んで '+sorted+' 頁です。同じ鍵のグループをメモリに置けると仮定します。両表の外部整列を別に実行してから読む場合は '+unsorted+' 頁です。',
 ]};
}
