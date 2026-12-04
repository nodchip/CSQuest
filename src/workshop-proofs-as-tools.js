import {curryCases,curryDone,curryLabel} from './curry-howard.js';

const constructions={
 identity:['intro','use:0'],
 swap:['intro','unpack:0','pair','use:2','use:1'],
 apply:['intro','unpack:0','apply:1','use:2'],
 either:['intro','case:0','right','use:1','left','use:1'],
 distribute:['intro','unpack:0','case:2','left','pair','use:1','use:3','right','pair','use:1','use:3'],
};
const check=(id,history)=>curryDone(id,history)?'完成':'未完成';
const guide={
 caption:'証明の目標と道具の型を重ねる',
 columns:['仕事','命題として読む','型として読む','札で確かめた結果'],
 rows:Object.entries(curryCases).map(([id,{name,goal}])=>[
  name,curryLabel(goal),curryLabel(goal,'type'),check(id,constructions[id]),
 ]),
};
const alternatives={
 caption:'どちらの印でも目的の型にする',
 columns:['用意した処理','左にAが来たとき','右にBが来たとき','目標まで組めたか'],
 rows:[
  ['両方を扱う','Aに右の印を付ける','Bに左の印を付ける',check('either',constructions.either)],
  ['左だけを扱う','Aに右の印を付ける','処理がない',check('either',constructions.either.slice(0,4))],
  ['右だけを扱う','処理がない','Bに左の印を付ける','未完成'],
 ],
};
function single(choices,answer,feedback,plot){
 return {choices,answer,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
export const workshopProofsAsToolsTrials={
 implication:single([
  'AとBを同時に受け取る箱があれば、いつでもAならBを表せます',
  'Aを前提として受け取り、そこからBを作る手順です。AならAなら、受け取ったものを返します',
  'AかBかを選んだ印を付ければ、Aを使って必ずBを作れます',
 ],1,[
  '両方の値を持つ積と、Aを受け取るとBを作る関数を区別します。',
  '含意の前提と結論は、関数が受け取る値の型と返す値の型に対応します。',
  '和の印は持っている側を示します。どちらかを持つことから、AをBに変える関数は得られません。',
 ],guide),
 apply:single([
  'AからBを作る道具とAの組を開き、道具にAを渡してBを得ます',
  '同じAを返しただけでも、Bを得たことになります',
  '組に道具が含まれれば、材料Aを用意せずにBを得られます',
 ],0,[
  'AとAからBへの道具があれば適用できます。証明では、AとAならBからBを得ます。',
  'AとBは別の型です。この例は道具を使ってBを作る必要があります。',
  '道具の入口はAです。組のもう一方から取り出したAを渡します。',
 ],guide),
 pair:single([
  'AとBの組から、最初のAだけ渡せば新しいBとAの組になります',
  'AとBの組はどちらかの印を持つ箱なので、片方がくるまで待ちます',
  '組を開いてAとBの両方を得ます。B、Aの順に組み直します',
 ],2,[
  '連言には両方が必要です。組を作り直すにはAもBも使います。',
  '積は二つの値を持ちます。和のように片方だけがあるわけではありません。',
  '連言から片方ずつを取り出せます。組を逆にする操作で、BとAの両方がそろいます。',
 ],guide),
 either:single([
  'AとBを同時に取り出して組にします。どちら側の印もなくて構いません',
  '左のAは右の印に、右のBは左の印に付け替えます。両方でBまたはAを返します',
  '左のAを右の印に付け替えれば、右のBが来た場合は考えなくて構いません',
 ],1,[
  '和ではどちらか一つを受け取ります。印を見て、対応する場合を処理します。',
  '二つの枝をどちらも組むと、どちらの値が来ても同じ目的の和の型を返せます。',
  'この手順だけでは右のBに対する証明が途中です。両方を調べます。',
 ],alternatives),
 compose:single([
  'Aの値とBかCの箱を開き、BのときAとBを組にして左へ、CのときAとCを組にして右へ入れます',
  '箱を開く前にBかCのどちらの値があるか分かるため、Aは使わずに片方だけを選べます',
  'Bを得るまで何度も試し、Cだった場合の出力を考えずに済ませます',
 ],0,[
  'Aはどちらの枝でも使えます。片方を選ぶことと、両方の値で組を作ることを組み合わせられました。',
  '印に応じて取り出せる値が変わります。Aは左右のどちらの組を作るときにも必要です。',
  'BとCの二つの場合に対応して、どちらでも出力の和に入れます。',
 ],guide),
};
