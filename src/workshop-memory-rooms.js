import {createRefTrial,refCounts,refStep} from './reference-counting.js';

const spans=[{address:2,size:2},{address:7,size:3}];
function firstFit(size){return spans.find(span=>span.size>=size)?.address??null;}
const manual={
 caption:'同じ棚の空きを使うとき、連続する長さを調べる',
 columns:['必要な大きさ','空いている長さの合計','連続する空き','最初に使える場所'],
 rows:[2,3,4].map(size=>[String(size),'5','2 と 3',firstFit(size)===null?'なし':String(firstFit(size))]),
};

const old=[
 {id:'A',address:0,size:2,children:['B']},
 {id:'X',address:2,size:3,children:[]},
 {id:'B',address:5,size:2,children:[]},
];
function reachable(heap){
 const pending=['A'],seen=new Set();
 const byId=new Map(heap.map(object=>[object.id,object]));
 while(pending.length){
  const id=pending.shift();
  if(seen.has(id))continue;
  seen.add(id);
  pending.push(...byId.get(id).children);
 }
 return seen;
}
const live=reachable(old);
const moving=new Map();
let cursor=0;
for(const object of old){
 if(!live.has(object.id))continue;
 moving.set(object.id,cursor);
 cursor+=object.size;
}
const copying={
 caption:'届く箱を残し、そのまま置く方式と別の場所へ移す方式を比べる',
 columns:['箱','元の位置','印を付けて回収','別の領域へ写す'],
 rows:old.map(box=>[
  box.id,String(box.address),live.has(box.id)?'そのまま '+box.address:'空きになる',
  live.has(box.id)?'新しい位置 '+moving.get(box.id):'写さない',
 ]),
};
const forwarding={
 caption:'箱を動かしたら、保存していた参照も更新する',
 columns:['参照の意味','もとの場所','新しい場所'],
 rows:[
  ['根からA',String(old[0].address),String(moving.get('A'))],
  ['AからB',String(old.find(box=>box.id==='B').address),String(moving.get('B'))],
 ],
};

const released=refStep(createRefTrial('cycle'),'release');
const afterA=refStep(released,'A');
const counts=refCounts(afterA);
const areas={
 caption:'片付けの手間と、いつ消してよいか',
 columns:['方式','回収の時点','使う条件'],
 rows:[
  ['手動の確保・解放','使う側が役目を終えた場所を返す','残る参照が無いことを使う側で確かめる'],
  ['参照計数','参照が0になった所を順に外す','根から外れた輪には '+Object.entries(counts).map(([id,n])=>id+' が '+n).join('、')+' で残る'],
  ['リージョン（アリーナ）','同じ場所にためたものを作業終わりにまとめて返す','次に必要なものは、先に別の寿命の領域へ移すか、別に確保する'],
 ],
};
function single(choices,answer,feedback,plot){
 return {choices,answer,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
export const workshopMemoryRoomsTrials={
 manual:single([
  '空きは合計5なので、連続した4をそのまま確保できます。',
  '空きは2と3に分かれ、連続した4は取れません。使い終わった場所を返すときは、使っている別名が残っていないかも確かめます。',
  '手動で解放する命令は、残っている参照を追ってどの例でも自動で修正します。',
 ],1,[
  '合計と最大の連続した空きは別です。ここでは連続した空きは長さ3までです。',
  '使う側が確保と解放を選ぶ場合、場所が取れる条件と、まだ使う参照がないことを分けます。',
  'malloc と free のような手動の操作では、どこがまだ使われるかを自動では追いません。',
 ],manual),
 copying:single([
  '印を付けて回収する方式は到達できる箱を元の場所に残せます。コピー方式は到達できる箱だけを別の領域へ集めます。',
  'コピー方式は根から届かない箱を必ず最初にコピーします。',
  '印を付けて回収すると、残る箱は必ず隙間がないように移動します。',
 ],0,[
  '根から届くAとBだけを残します。別の領域へ写すと、残す箱の間の隙間を詰められます。',
  '根から届くものだけを写します。Xには根から届きません。',
  'このマーク・スイープは、元の場所で空きを作る方式です。別に詰める方式もあります。',
 ],copying),
 forwarding:single([
  '写したあとのBが古い位置と同じでなくても、Aの参照は元の5のままでよいです。',
  '動かすときは、根とすべての参照を空にし、何も取り出さないようにします。',
  '動かした箱の新しい位置を覚え、根からの参照と、箱から箱への参照を新しい位置へ直します。',
 ],2,[
  'Aが見に行く位置を5のままにすると、新しい領域のBを指しません。',
  '使っていた参照を保つために、移動先の位置へ書き換えます。',
  'AからBへの参照は5から2へ変わります。コピーする領域を別に確保する費用も考えます。',
 ],forwarding),
 areas:single([
  '同じアリーナのものは、最後にどれか一つ使い終われば、まだ使うものも全て同時に返してよいです。',
  '同じ時点で使い終わるものはアリーナでまとめて返せます。長く使うものは寿命を分け、参照計数では循環も別に考えます。',
  '参照計数でも、入口から届かなくなった輪は毎回ただちに消えます。',
 ],1,[
  'まとめて返すときは、アリーナの中にまだ使うものがないことを確かめます。',
  '使い終える時点をそろえ、違う寿命のものは分けられました。参照を数えるだけでは輪も残ります。',
  '輪の中の箱は互いを指し、入口を外しても互いへの数が正で残ります。',
 ],areas),
};
