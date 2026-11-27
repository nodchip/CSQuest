import {vectorAppend,vectorCreate,vectorIndex,vectorOpen,vectorPackage,vectorReplicate,vectorStones} from './dependent-vectors.js';

const stones=items=>items.map(item=>vectorStones[item]).join('・')||'空';
const inputs=[0,2,3];
const repeats={
 caption:'選んだ数で結果の型が変わる',
 columns:['渡した長さ n','結果に残る石','長さで決まる型'],
 rows:inputs.map(count=>{
  const result=vectorReplicate({...vectorCreate(),count,repLength:count});
  return [count,stones(result.items),'列('+result.items.length+')'];
 }),
};
const packets={
 caption:'長さと、その長さの列を一緒に渡す',
 columns:['添える数','石の列','開き直す結果'],
 rows:[
  [0,[]],
  [2,['moon','star']],
  [3,['moon','star']],
 ].map(([witness,left])=>{
  const state={...vectorCreate(),witness,left};
  const result=vectorPackage(state);
  if(!result.ok)return [witness,stones(left),'長さが違うため拒む'];
  const opened=vectorOpen(state);
  return [witness,stones(left),opened.length+'と列('+opened.items.length+')'];
 }),
};
const combinations={
 caption:'二つの列の長さを加える',
 columns:['左と右の長さ','結果の型','結果の列'],
 rows:[
  [[],['moon']],
  [['moon'],['star','star']],
  [['moon','moon'],['star','star','star']],
 ].map(([left,right])=>{
  const result=vectorAppend({...vectorCreate(),left,right,resultLength:left.length+right.length});
  return [left.length+'と'+right.length,'列('+result.items.length+')',stones(result.items)];
 }),
};
const indexes={
 caption:'列の長さに入る場所だけを指定する',
 columns:['列の長さ','位置の札','結果'],
 rows:[[0,1],[2,1],[2,2],[2,3]].map(([length,index])=>{
  const state={...vectorCreate(),left:['moon','star'].slice(0,length),index};
  const result=vectorIndex(state);
  return [length,index,result.ok?vectorStones[result.item]+'を取り出す':'位置が範囲外'];
 }),
};
function single(choices,answer,feedback,plot){
 return {choices,answer,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
export const workshopCountedVectorsTrials={
 pi:single([
  '同じ石を並べるなら、入力の数に関係なく長さ2の型になります',
  'どの長さnにも、n個の石を持つ列(n)を返します。0なら空、2なら二つの石を持つ型です',
  '先に一つの長さを決めれば、選ばれたどのnに対しても列(n)を用意したことになります',
 ],1,[
  '石の種類は同じでも、列の長さは入力の数で変わります。',
  '依存関数は入力の値によって結果の型が変わることを表せます。すべてのnに対応する構成が全称の考え方です。',
  '全てのnに対応するには、選ばれたnの長さの列を作る方法が必要です。',
 ],repeats),
 sigma:single([
  'ある長さnと、それに合う列(n)を一緒に包みます。二つの石を包むならn=2です',
  '長さを添えなくても、どの列も任意のnの型として取り出せます',
  '長さと種類が両方そろえば、長さ3の札と二つの石の列を包めます',
 ],0,[
  '依存対では、最初の値nで次に入れる列の型が決まります。存在を示すときの証拠と同じ形です。',
  'この包みは長さの値と対応する型の列を一緒に渡します。',
  '長さ3の札と二つの石の列は合いません。添える値が次の型を決めます。',
 ],packets),
 append:single([
  'どちらかが空でも、結果の長さは二つの長さの積です',
  '連結すると、結果はいつも左の列の長さと同じです',
  '長さmとnをつなげば列(m+n)です。0と1なら1、2と3なら5になります',
 ],2,[
  'つないだ列には、どちらの石も順につなぎます。長さは足します。',
  '右に石があれば、左だけの長さより長くなります。',
  '依存する結果の型に、二つの長さの和を使います。空の列をつないでも数は増えません。',
 ],combinations),
 index:single([
  '長さ2に対し、どの正の数の位置も指定できます',
  '長さ2で指定できるのは位置1と2です。長さ0なら使える位置はありません',
  '位置に負の数がなければ、長さを確かめる必要はありません',
 ],1,[
  '位置の型は列の長さに従います。長さ2なら位置3は範囲外です。',
  '列の長さに従って許される位置を決められます。ゲームでは最初を1と数えます。',
  '正の数でも、列が持つ位置を越える場合は指定できません。',
 ],indexes),
 compare:single([
  '何を選んでもそれに合う列を作れる依存関数と、ある一つの長さと列を渡す依存対を区別します',
  '長さ一つの包みができれば、すべての長さに対応する関数も得られます',
  '依存するのは石の種類だけで、入力として選ぶ長さには影響を受けません',
 ],0,[
  '全称に対応するものはすべての入力に応えます。存在に対応するものは、ある入力とそれに合う値を組にします。',
  'ある長さで列を作れることと、任意の長さで列を作れることは違います。',
  'この例では長さが、結果の列や位置の型を決める値として使われています。',
 ],packets),
};
