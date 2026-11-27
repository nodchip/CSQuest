import {timedReplay} from './timed-ledger.js';

const table=(caption,columns,rows)=>({caption,columns,rows});
function single(choices,answer,feedback,plot){
 return {choices,answer,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['試す案を一つ選びましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
const query=(mode,guess)=>({type:'query',mode,guess});
const baseline=[query('exact',0),query('raw',5),query('view',5),{type:'insert'},query('raw',6),query('view',5)];
const later=timedReplay(baseline);
const refreshed=timedReplay([...baseline,{type:'refresh'},query('view',6)]);
const saved=table('最初の区間を集計してから取引を追加',['読むとき','最初の区間の束数','調べた行数'],
 [['追加後に元から読み直す',6,later.orders.length],
  ['追加後に前の集計を読む',later.cache[0].qty,later.last.reads],
  ['集計を更新してから読む',refreshed.cache[0].qty,refreshed.last.reads],
 ]);
const slips=[
 ['A','西',true],['B','東',true],['C','西',false],['D','西',true],['E','東',false],['F','西',false],
];
const west=slips.map(([,place])=>place==='西'?1:0);
const ready=slips.map(([, ,arrived])=>arrived?1:0);
const intersection=west.map((bit,i)=>bit&ready[i]);
const bitmap=table('同じ順序の札で二つの条件を重ねる',['札','西','到着済み','両方'],
 slips.map(([id],i)=>[id,west[i],ready[i],intersection[i]]));
const tokens=['001011','000101','010111','100011','100011','110100'];
const registerRows=[];
const registers=[0,0,0,0];
for(const token of tokens){
 const bucket=Number.parseInt(token.slice(0,2),2);
 const rest=token.slice(2);
 const firstOne=rest.indexOf('1');
 const rank=firstOne===-1?rest.length+1:firstOne+1;
 registers[bucket]=Math.max(registers[bucket],rank);
 registerRows.push([token,bucket,rank,registers[bucket]]);
}
const sketches=table('区切りごとに長い印を残す模型',['ハッシュの札','使う箱','最初の1の位置','箱に残る最大'],
 registerRows);
const estimates=table('概算に使う箱の数と誤差の目安',['箱の数','典型的な相対標準誤差'],
 [64,256].map(count=>[count,(1.04/Math.sqrt(count)*100).toFixed(1)+'%']));
export const valleyMaterializedCountsTrials={
 saved:single([
  '集計を一度保存すれば、元に取引が足されても必ず同時に集計が変わる',
  '最初の区間は元を読むと6束、更新前の保存済み集計は5束。集計を更新した後は6束になるので、いつ更新したかも考える',
  '元の取引と保存した集計で行数が違えば、どちらを使っても結果の値は同じです',
 ],1,[
  '保存済みの結果は更新するまで前の値です。元の資料と結果の時点を調べます。',
  '実体化ビューのように結果を保管すると、問い合わせごとの元の走査を減らせる場合があります。更新の費用と新しさが必要です。',
  '読み取った数と値を確かめ、更新の手順やかかる費用も含めて比較します。',
 ],saved),
 bitmap:single([
  '西の札と到着済みの札を同じ順に対応させ、両方が1のAとDを取り出す',
  '二つの条件のどちらかが1なら、両方に当てはまるのでBやCも取り出す',
  '札の並びが別でも数字の位置が同じなら、そのまま条件を重ねてよい',
 ],0,[
  '一つずつの札の位置がそろっているので、ビットごとのANDで両方を満たす札を取り出せます。',
  'いずれかが当てはまる和と、両方が当てはまる積を区別します。',
  '同じ位置が同じ札を表している必要があります。',
 ],bitmap),
 sketch:single([
  '箱に残る印を足せば、重複を除いた個数の正確な結果が得られ、元の札も復元できる',
  '同じハッシュの札がもう一度届くたび、箱に記録した最大値に一つずつ足す',
  '先頭で箱を選び、残りで最初の1の位置を調べ、箱に最大だけを残す。同じ札が来ても最大値はもう増えない',
 ],2,[
  '箱には元の札の一覧が残りません。概算を求める手掛かりと、正確な集合を区別します。',
  '同じ値からは同じ印ができ、すでに残した最大をもう一度足しません。',
  'HyperLogLogでは区切った箱の最大を組み合わせて種類の数を概算します。この試験では箱を更新する規則を試しています。',
 ],sketches),
 choose:single([
  '個別の札の一覧が必要なら概算の箱で足りる。正確な数が必要かどうかは調べない',
  '正確な突合せは元の記録を使い、概算でよい大量の種類の数なら誤差の目安を考えて箱の数を選ぶ。速さと新しさは目的に合わせる',
  '箱を64から256にすると、どの一回の試験でも誤差は厳密に半分になる',
 ],1,[
  '箱の値は圧縮した要約です。一覧や正確な値が必要な請求などは別にします。',
  '箱を四倍にすると、原論文の典型的な標準誤差の式では、13.0%から6.5%になります。一回ごとの誤差を保証する数字ではありません。',
  '典型的な誤差の目安と、一回の結果を区別します。ハッシュや対象件数の条件でも結果が変わります。',
 ],estimates),
};
