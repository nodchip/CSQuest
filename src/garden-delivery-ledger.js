import {multiplyMatrices} from './matrix-product.js';

const add=(a,b)=>a.map((value,i)=>value+b[i]);
const scale=(k,a)=>a.map(value=>k*value);
const format=v=>'('+v.join(', ')+')';
const [u,v,w]=[[2,1,-1],[-1,3,2],[0,-2,4]];
const amounts=[[2,1],[1,3]];
const inventory=[10,15];
const delivered=matrix=>multiplyMatrices(matrix,[[3],[4]]).flat();

function trial(choices,answer,describe){
 return {choices,answer,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['試す札を一つ選びましょう。']};
  return {ok:selected[0]===answer,lines:describe(selected[0])};
 }};
}

export const supplyTrials={
 add:trial([
  '足す順や括弧を変えても同じ移動になる。零ベクトルを足しても変わらない',
  '括弧を変えると着く点が変わる。零ベクトルを足すと原点に戻る',
  '足す順を変えても同じだが、出発点に戻るには同じ矢印をもう一度足す',
 ],0,index=>{
  const left=add(add(u,v),w),right=add(u,add(w,v));
  const proposed=[right,add(left,[0,0,0]),add(u,u)];
  return [
   '左から順に足した結果は '+format(left)+'。'+['順と括弧を変えた結果は '+format(proposed[index]),'動かない矢印を足しても '+format(proposed[index]),'同じ矢印をもう一度足すと '+format(proposed[index])][index]+' です。',
   '横と縦は別々に足します。足す順や括弧を替えても同じ場所に着き、動かない矢印を足しても着く場所は変わりません。u の逆向きは '+format(scale(-1,u))+' で、u と足すと '+format(add(u,scale(-1,u)))+' です。',
  ];
 }),
 scalar:trial([
  '−2(u+v)=(−2u)+v。括弧の中の先頭の矢印だけ伸ばす',
  '−2(u+v)=(−2u)+(−2v)。2(−3u)=−6u。u+u+u=3u',
  '−2(u+v)=(−2u)+(−2v)。2(−3u)=(2−3)u。u+u+u=2u',
 ],1,index=>{
  const distributed=[add(scale(-2,u),v),add(scale(-2,u),scale(-2,v)),add(scale(-2,u),scale(-2,v))][index];
  const factor=index===2?-1:-6;
  return [
   '括弧に入れた合計の −2 倍は '+format(scale(-2,add(u,v)))+'。選んで展開した右辺は '+format(distributed)+' です。',
   '続けて掛ける倍率は積でまとめます。2(−3u) は '+format(scale(2,scale(-3,u)))+'。選んだまとめ方では '+format(scale(factor,u))+' です。',
   '矢印を先に足しても、同じ倍率で伸ばしてから足しても同じです。倍率の方を先に足しても、u+u+u=(1+1+1)u=3u です。',
  ];
 }),
 limits:trial([
  'いくつかの矢印で確かめられたので、成分の数が違っても足せる',
  '０倍も１倍も元の矢印を保つ。掛けたあとも第３成分は変えない',
  '同じ個数の実数成分を持つ矢印の和と実数倍はその空間に入る。０倍は零、１倍は元の矢印',
 ],2,index=>[
  ['対応する成分を足すので、例えば成分２個の矢印と３個の矢印の和には追加の定義が必要です。','u の０倍は '+format(scale(0,u))+'、１倍は '+format(scale(1,u))+' です。','３次元の u の０倍は '+format(scale(0,u))+'、１倍は '+format(scale(1,u))+'。成分の個数は変わりません。'][index],
  'n 個の数を持つ矢印では、足すことも伸ばすことも、一つずつ対応する数で計算します。数を表す欄を増やしても、同じ決まりが使えます。',
 ]),
 crops:trial([
  '種の式は 2x+y=10、球根の式は x+3y=15',
  '種の式は 2x+y=15、球根の式は x+3y=10',
  '種の式は 2x+3y=10、球根の式は x+y=15',
 ],0,index=>{
  const totals=delivered(index===2?[[2,3],[1,1]]:amounts);
  const given=index===1?[15,10]:inventory;
  return [
   '青３袋と赤４袋を選んだ札の左辺に入れると '+totals.join('、')+'。札の右辺は '+given.join('、')+' です。',
   '各式は同じ品物だけを数えます。青い袋１つに種の小袋２つ、赤には１つ。球根は青１袋に１個、赤１袋に３個です。',
  ];
 }),
 count:trial([
  '袋の式は 2x+y=7、球根の式は x+3y=15',
  '袋の式は x+y=7、球根の式は x+3y=15',
  '袋の式は x+y=7、球根の式は 3x+y=15',
 ],1,index=>{
  const totals=delivered([[[2,1],[1,3]],[[1,1],[1,3]],[[1,1],[3,1]]][index]);
  return [
   '青３袋と赤４袋で、選んだ左辺は '+totals.join('、')+'。報告の値は７袋と15個です。',
   '袋の式では、青１袋も赤１袋も一つと数えます。二式の差は 2y=8。y=4 を戻すと x=3 です。',
  ];
 }),
 reconcile:trial([
  '2x+y=10 と 4x+2y=21 は同じ条件。x,y はどちらも自由に決められる',
  '右辺だけを21に変えた隣の台の報告を採用すれば、元の式とも合う',
  '4x+2y=20 は元と同じ条件。4x+2y=21 なら矛盾する。青３袋、赤４袋が球根の数にも合う',
 ],2,index=>[
  ['元の種の式を２倍すると 4x+2y=20。21 になるような組は元の式を満たせません。','21 を採用すると、同じ左辺が20でも21でもあることになり、袋の組はありません。','20 の式だけを追加しても新しい条件は増えません。二つの式が同じ直線を表します。'][index],
  '元の報告で (x,y)=(3,4) を使うと、種 '+inventory[0]+' 小袋、球根 '+inventory[1]+' 個です。負の袋数や袋の端数は実際の荷物として使えません。',
 ]),
};
