const roads=['橋','森','門'];
export const signed=new Set(['森','門']);
export const closed=new Set(['橋']);

export function search(cut){
 const rows=[],answers=[];
 for(const road of roads){
  const found=signed.has(road);
  const stop=cut==='early'||(cut==='late'&&found);
  rows.push([road,found?'印あり':'印なし',found?'答えに加える':'失敗',stop?'ここで打ち切る':'次の候補へ']);
  if(found)answers.push(road);
  if(stop)break;
 }
 return {rows,answers};
}
const tries={
 caption:'同じ候補順でカットの位置だけを変える',
 columns:['カットを置く場所','試した道','返る答え'],
 rows:[['なし','none'],['印を確かめた後','late'],['最初の道を選んだ直後','early']].map(([label,mode])=>{
  const {rows,answers}=search(mode);
  return [label,rows.map(row=>row[0]).join(' → '),answers.join('、')||'なし'];
 }),
};
const all={
 caption:'カットを使わず、候補ごとに印を確認する',
 columns:['候補の順','印を探す','結果','探索'],
 rows:search('none').rows,
};
const layout={
 caption:'Prolog の規則を構成する二つの副目標とカット',
 columns:['規則','節の本体','答え'],
 rows:[
  ['全部の道','road(fork, X), signed(X)',search('none').answers.join('、')],
  ['最初に通れる道','road(fork, X), signed(X), !',search('late').answers.join('、')],
  ['早すぎるカット','road(fork, X), !, signed(X)',search('early').answers.join('、')||'なし'],
 ],
};
const evidence={
 caption:'印が導けない場合と、通れない証拠がある場合',
 columns:['道','印の事実','閉鎖の事実','印を閉世界で扱う例','開世界で現地の状況を扱う例'],
 rows:[...roads,'丘'].map(road=>[
  road,signed.has(road)?'ある':'なし',closed.has(road)?'ある':'なし',
  signed.has(road)?'印あり':'印なしと扱う',
  signed.has(road)?'印あり':closed.has(road)?'閉鎖を確認':'不明',
 ]),
};
function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
export const workshopStampedRoutesTrials={
 alternatives:step([
  '橋で印が見つからない時点で、他の候補があっても答えはありません。',
  '候補の橋、森、門を順に選びます。橋は失敗し、戻って森と門で印を確認します。',
  '印があるのは森か門のどちらか一つです。プログラムは毎回無作為に決めます。',
 ],1,[
  '橋の失敗から、道を選ぶ場所に戻って他の候補を試せます。',
  '同じ問いに対する複数の答えを、順に取り出せました。',
  'この探索では事実を記録した順を使い、二つの答えを得ます。',
 ],all),
 build:step([
  'road(fork, X), signed(X), ! の順にすると、印が確かめられた最初の道を返します。',
  'road(fork, X), !, signed(X) の順にすると、印がない橋を飛ばせます。',
  'signed(X) を一度も調べず、並んでいる最初の道を通ります。',
 ],0,[
  '道の候補と印を結びつけ、条件を満たしてからカットで探索を終えました。',
  '橋を選んだ時点でカットすると、橋の印がないと分かった後に戻れません。',
  '道があることと印があることの両方を確かめます。',
 ],layout),
 cut:step([
  'カットを足すと、調べる順に関係なく、毎回森と門が返ります。',
  '最初の道を選んだ直後に止めると橋が答えになり、印は後から増えます。',
  'カットなしなら森と門、確かめた後なら森、先に打ち切ると答えなしです。',
 ],2,[
  'カットで、後から調べる候補が残るかどうかが変わります。',
  '橋に印がないため、その枝は失敗し、戻って森へ進むこともできません。',
  'カットを置く場所で、探索する候補と返る答えが変わることを確かめました。',
 ],tries),
 worlds:step([
  '記録に印が見つからない道は、現地でも全て閉鎖されています。',
  '閉じた記録だけで考えるなら、島の丘に印がある証明は失敗します。開世界で現地を考えるなら丘は不明で、橋には閉鎖の証拠があります。',
  '開世界では、印を調べられない道も全て通れるものとします。',
 ],1,[
  '印があると示せないことと、閉鎖の記録があることを分けます。',
  '閉世界での失敗と、開世界で未知のまま残ることを区別できました。',
  '情報が不足する場合に、真と決めることも偽と決めることも保留できます。',
 ],evidence),
};
