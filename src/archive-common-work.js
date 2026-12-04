import {commonPrefixLength} from './lcs.js';

export const commonCandidateCards=['BCAB','BCBA','BDAB','ABCD','BCABA'];
export const commonCellCards=[
 '共通する印はないので、長さを0にする',
 '両方の末尾を外して調べた長さに1を足す',
 '片方ずつ末尾を外して調べ、長い方を残す',
 '末尾で印が合わないので、長さを0にする',
 '空でない方の巻物を使い、その巻物の長さを書く',
 '両方の末尾を外して調べた長さを、そのまま書く',
];
export const commonTraceCards=[
 '上と左が同じ長さなら、上からたどってもよい',
 '上と左が同じ長さなら、左からたどってもよい',
 'B と C のように末尾が違っていても、どちらかを拾って左上へ進む',
];
export const commonMemoryCards=[
 '二つの巻物で、先頭から何文字ずつ使うかを、問いを区別する目印にする',
 '同じ目印なら長さは同じなので、一度求めた答えを使う',
 '長さだけ求めるなら、すべての行を置いておかずに前の行を使って進められる',
 '残りの文字の合計が同じなら、二つの残り方が違っていても答えは必ず同じになる',
];
const select=(choices,answers)=>choices.length===answers.length&&answers.every(i=>choices.includes(i));

export function commonTable(a,b){
 const rows=Array.from({length:a.length+1},()=>Array(b.length+1).fill(0));
 for(let i=1;i<=a.length;i++)for(let j=1;j<=b.length;j++){
  rows[i][j]=commonPrefixLength(a[i-1]===b[j-1],rows[i-1][j-1],rows[i-1][j],rows[i][j-1]);
 }
 return rows;
}

export function commonLengthInRows(a,b){
 if(b.length>a.length)[a,b]=[b,a];
 let previous=Array(b.length+1).fill(0),current=[...previous];
 for(const letter of a){
  for(let j=1;j<=b.length;j++)current[j]=commonPrefixLength(letter===b[j-1],previous[j-1],previous[j],current[j-1]);
  [previous,current]=[current,previous];
 }
 return {length:previous[b.length],slots:previous.length+current.length};
}

export function restoreCommon(a,b,table,preferAbove){
 const backward=[],moves=[];
 let i=a.length,j=b.length;
 while(i>0&&j>0){
  if(a[i-1]===b[j-1]){
   backward.push(a[i-1]);moves.push(`${a[i-1]} を拾い左上`);i--;j--;
  }else if(table[i-1][j]>table[i][j-1]||preferAbove&&table[i-1][j]===table[i][j-1]){
   moves.push('上');i--;
  }else{
   moves.push('左');j--;
  }
 }
 return {subsequence:backward.reverse().join(''),moves};
}

export function compareCommonWork(a,b,memoized){
 const cache=new Map();
 let calls=0,reused=0;
 function length(i,j){
  calls++;
  const state=i*(b.length+1)+j;
  if(memoized&&cache.has(state)){reused++;return cache.get(state);}
  let value=0;
  if(i&&j)value=a[i-1]===b[j-1]?1+length(i-1,j-1):Math.max(length(i-1,j),length(i,j-1));
  if(memoized)cache.set(state,value);
  return value;
 }
 return {length:length(a.length,b.length),calls,reused};
}

function follows(candidate,source){
 let next=0;
 for(const ch of source)if(ch===candidate[next])next++;
 return next===candidate.length;
}

const a='ABCBDAB',b='BDCABA';

export function runCommonCandidates(choices){
 const longest=commonTable(a,b).at(-1).at(-1);
 const answers=commonCandidateCards.flatMap((candidate,i)=>candidate.length===longest&&follows(candidate,a)&&follows(candidate,b)?[i]:[]);
 return {ok:select(choices,answers),lines:[
  `二つの巻物から拾える共通部分列の最大の長さは ${longest} です。`,
  ...commonCandidateCards.map(candidate=>{
   if(follows(candidate,a)&&follows(candidate,b))return `${candidate} はどちらからも順に拾えます。`;
   return `${candidate} は${!follows(candidate,a)?'最初':'二番目'}の巻物から順に拾えません。`;
  }),
  '印を飛ばせるので、巻物の中で隣り合っていなくても構いません。選んだ印の前後の順は変えられません。',
 ]};
}

export function runCommonCells(choices){
 if([[0,4],[1,5],[2,3]].some(([a,b])=>choices.includes(a)===choices.includes(b)))return {ok:false,lines:['3つの項目から表に書く決まりを一つずつ選んでください。']};
 const rows=commonTable(a,b);
 const empty=choices.includes(0)?rows[0][2]:2;
 const different=choices.includes(2)?rows[2][2]:0;
 const same=rows[2][2]+Number(choices.includes(1));
 return {ok:select(choices,[0,1,2]),lines:[
  `空の巻物と「BD」を比べると、選んだ決まりでは${empty}と書きます。${empty===0?'拾える共通の印はありません。':'空の巻物からは印を拾えません。'}`,
  `「ABC」と「BDC」は末尾の C が同じです。選んだ決まりでは${same}と書きます。C も拾えるので、左上の${rows[2][2]}に1を足して${rows[3][3]}になります。`,
  `「AB」と「BD」は末尾が違います。選んだ決まりでは${different}と書きます。B は両方にあるので、最も長い並びは1文字です。`,
 ]};
}

export function runCommonTrace(choices){
 const first='ABC',second='ACB',rows=commonTable(first,second);
 const above=restoreCommon(first,second,rows,true),left=restoreCommon(first,second,rows,false);
 return {ok:select(choices,[0,1]),lines:[
  `右下の長さは ${rows[3][3]}。末尾 C と B は違います。上と左はともに長さ2です。`,
  `上を優先すると ${above.moves.join(' → ')}。拾った順を逆に読み、${above.subsequence}。`,
  `左を優先すると ${left.moves.join(' → ')}。拾った順を逆に読み、${left.subsequence}。`,
  '長さを保てる方向が2つあるので、どちらの道順も使えます。',
 ]};
}

export function runCommonMemory(choices){
 const rolling=commonLengthInRows(a,b);
 const lines=[['ABCD','WXYZ'],[a,b]].map(([x,y])=>{
  const repeated=compareCommonWork(x,y,false),cached=compareCommonWork(x,y,true);
  return `${x} と ${y}。答えは長さ ${cached.length}。再計算では ${repeated.calls} 回、答えを記録すると ${cached.calls} 回の問い合わせで、うち ${cached.reused} 回は表の答えを使います。`;
 });
 return {ok:select(choices,[0,1,2]),lines:[...lines,
  '残りの合計が3文字でも、AB と A なら長さ1、ABC と空なら0です。どちらの巻物を何文字使うかが必要です。',
  '表を全部埋める方法では、m 文字と n 文字で調べる組が m×n 個あります。',
  `この7文字と6文字の例は、空の行と列を含めて表が56マスです。長さだけなら2行 ${rolling.slots} マスで長さ ${rolling.length} を求められます。この表を使って道順も戻すときは、以前の行も残します。`,
 ]};
}
