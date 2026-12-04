export const combinationPairs=['AB','AC','AD','BC','BD','CD'];

export function herbCombinationReason(kind,progress,action){
 if(progress.done)return {
  list:'AとBを選んだ組は、BとAを選んだ組と同じです。同じ組を一度だけ数えると、AB・AC・AD・BC・BD・CDの6通りです。',
  sort:'Dを含む三組と、Dを含まない三組に重なりはありません。すべての組がどちらかに入るので、3＋3で六通りです。',
  triangle:'Dを入れる場合は残る三種類から一つ、入れない場合は三種類から二つを選びます。三角形の両上の3はこの二つの数なので、足して6になります。',
 }[kind];
 if(action.startsWith('sort:')){
  const [,position]=action.split(':'),pair=combinationPairs[Number(position)];
  return pair.includes('D')?`${pair}にはDが一つ入っています。この組は「Dを含む」の方に置きます。`:
   `${pair}にあるのは${pair[0]}と${pair[1]}です。Dは選んでいないので「Dを含まない」の方に置きます。`;
 }
 if(kind==='list')return action==='answer:4'
  ?'4は選べる薬草の種類です。AだけでもB、C、Dとの三つの組ができるので、種類の数とは別に数えます。'
  :'ABとBAを二通りにすると12になります。今回は二種類が同じなら一組と数えるので、順を入れ替えたぶんを重ねて数えません。';
 if(action==='answer:9')return '三組から一組ずつ取り合わせる問題なら3×3です。今回はDが入る組と入らない組を全部数えるので、二つの数を足します。';
 return '3は片方の場合だけの数です。Dが入る組も入らない組も必要なので、もう片方の三組を加えます。';
}

export function replayHerbCombinations(kind,history){
 if(!['list','sort','triangle'].includes(kind)||!Array.isArray(history)||history.length>12)return null;
 let seen=[],done=false;
 for(const action of history){
  if(typeof action!=='string'||done)return null;
  let m=/^pair:([0-5])$/.exec(action);
  if(kind==='list'&&m&&!seen.includes(Number(m[1]))){seen.push(Number(m[1]));continue;}
  m=/^sort:([0-5]):(with|without)$/.exec(action);
  if(kind==='sort'&&m&&!seen.includes(Number(m[1]))&&combinationPairs[Number(m[1])].includes('D')===(m[2]==='with')){seen.push(Number(m[1]));continue;}
  if(kind==='list'&&seen.length===6&&action==='answer:6'||kind==='sort'&&seen.length===6&&action==='answer:3+3'||kind==='triangle'&&action==='answer:6'){done=true;continue;}
  return null;
 }
 return {seen,done};
}
export function advanceHerbCombinations(kind,history,action){const old=replayHerbCombinations(kind,history);if(!old||old.done)return null;const next=action==='reset'?[]:[...history,action];return replayHerbCombinations(kind,next)?next:null;}
