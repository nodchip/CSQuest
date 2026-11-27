import {shardFor} from './shard-routing.js';
import {partitionChoiceState} from './partition-choice.js';
import {quorumNodes,quorumModes} from './quorum.js';

const table=(caption,columns,rows)=>({caption,columns,rows});
function single(choices,answer,feedback,plot){
 return {choices,answer,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['試す案を一つ選びましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
const requests=[['K1',4],['K2',4],['K3',1],['K4',1]];
const placements=table('記録の置き方と問い合わせの偏り',['置き方','西の依頼','東の依頼'],
 [['parity','奇数・偶数'],['range','範囲']].map(([kind,label])=>{
  const west=requests.filter(([key])=>shardFor(kind,key)==='left').reduce((sum,[,count])=>sum+count,0);
  return [label,west,requests.reduce((sum,[,count])=>sum+count,0)-west];
 }));
const sampleActions=['write','read','heal','deliver','read'];
const policies=['reply','wait'];
function comparePolicies(selected){
 if(!selected.length||new Set(selected).size!==selected.length||selected.some(index=>policies[index]===undefined)){
  return {ok:false,lines:['試す読み方を選びましょう。']};
 }
 const rows=selected.map(index=>{
  const reads=partitionChoiceState(policies[index],sampleActions).reads;
  return [index===0?'分館ですぐ応答':'更新を確認するまで待つ',reads[0]==='wait'?'保留':reads[0],reads[1]];
 });
 return {ok:selected.length===2,
  lines:rows.map(([name,during,after])=>`${name}。伝令が止まったときは${during}、届いた後は${after}です。`),
  plot:table('同じ更新で応答する方針を変えた結果',['方針','連絡が途切れた時','更新を届けた後'],rows)};
}
const quorum=table('三つの写しのうち返答した場所',['方針','書く数','読む数','返答が一つのとき'],
 Object.values(quorumModes).map(({name,write,read})=>[name,write,read,write>1||read>1?'必要な数がそろわない':'その一件の値を使える。新しいとは限らない']));
export const valleyPartitionedStorageTrials={
 placement:single([
  '範囲で分けると K1 と K2 の依頼が同じ棚に8件集まる。奇数・偶数では西と東の依頼が5件ずつになる。新しい写しを置く話は別に考える',
  '各棚に二つずつ鍵があるので、どちらの置き方でも依頼の数は必ず5件ずつになる',
  '分割はすべての鍵を各棚に写す方式で、複製は違う鍵を棚に割り当てる方式です',
 ],0,[
  '同じ数の鍵でも依頼が集中すると偏ります。分割で置く鍵を分け、複製で同じ鍵の写しを持てます。',
  'K1とK2の依頼数を数え、同じ棚と別の棚に置いた場合を比べます。',
  '鍵を分割することと、同じ鍵の写しを増やすことは組み合わせられます。',
 ],placements),
 reads:{
  choices:['分館が持っている値ですぐに応答する','最新の変更を確認できるまで応答を待つ'],
  answer:[0,1],run:comparePolicies,
 },
 quorum:single([
  '応答が一つでも、書く数・読む数をそれぞれ二つと指定していれば、必ず新しい値を返せる',
  'どこから一つ応答が来ても、最初に更新した場所の値がいつでも返ってくる',
  '三つの写しの中で二つずつ読み書きし、一度の書込みが完了した後なら、読み書きの集合は重なる。ただし、いま応答が一つだけなら二つはそろわない',
 ],2,[
  '指定した数の返答がそろわない時は、待つかエラーにするなど、別の動作が必要です。',
  '一つだけを読むと、更新を受け取っていない写しの場合があります。',
  `${quorumNodes.length}か所のうち二つずつ選ぶと、書いた集合と読む集合は重なります。一か所しか答えない時は、必要な数に足りません。`,
 ],quorum),
 law:single([
  '切れた連絡を直せなくても、最新の変更が必ず返り、必ずすぐ応答する仕組みをいつでも選べる',
  '連絡が途切れたとき、完了した更新を読めることと、動いている場所から必ず応答を得ることは両方を保証できません。どちらを守るかはしている仕事の条件で考える',
  '伝令が届く場合も届かない場合も、すべての読み方は同じ動作になります',
 ],1,[
  '分館に変更が届かないときに、分館が待たず返した値は古い場合があります。',
  'これがCAP定理で扱う、通信の分断時の制約です。個々の更新と読取りの順を保つこと、動いている場所で完了することを区別します。',
  '連絡が復旧して変更を届けた後は、この試験の二つの読み方で3を確認できました。',
 ]),
};
