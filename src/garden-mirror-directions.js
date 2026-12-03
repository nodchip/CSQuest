import {characteristicCoefficients} from './characteristic-mirror.js';
import {multiplyMatrices} from './matrix-product.js';

const mirror=[[2,1],[0,3]];
const directions=[[1,0],[1,1]];
const table=matrix=>matrix.map(row=>'('+row.join(', ')+')').join('、');
const vector=(matrix,v)=>multiplyMatrices(matrix,v.map(value=>[value])).flat();
const cubic=matrix=>multiplyMatrices(multiplyMatrices(matrix,matrix),matrix);

export function mirrorInBasis(swapped){
 const order=swapped?[1,0]:[0,1];
 const basis=[0,1].map(i=>order.map(j=>directions[j][i]));
 const [[a,b],[c,d]]=basis;
 const det=a*d-b*c;
 const inverse=[[d,-b],[-c,a]].map(row=>row.map(value=>value/det));
 return {basis,inverse,diagonal:multiplyMatrices(inverse,multiplyMatrices(mirror,basis))};
}

function trial(choices,answer,describe){
 return {choices,answer,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['試す札を一つ選びましょう。']};
  return {ok:selected[0]===answer,lines:describe(selected[0])};
 }};
}

export const eigenMirrorTrials={
 polynomial:trial([
  '□×□＋5×□＋6。二つ引く代わりに足してから掛ける',
  '□×□−5×□＋6。□から2を引いた数と、3を引いた数を掛ける',
  '□×□−5×□＋5。掛けたあとに、鏡の右上に書いた1も引く',
 ],1,index=>{
  const [b,c]=characteristicCoefficients(mirror);
  const value=[[5,6],[b,c],[b,5]][index];
  return [
   '選んだ札では、□を一つだけ掛ける数は '+value[0]+'、□がない数は '+value[1]+' です。',
   '□−2 と □−3 を掛け、もう一方の斜めにある−1と0の積を引きます。残る式は □×□−5×□＋6 です。',
  ];
 }),
 kernel:trial([
  '２倍になるのは横の矢印、３倍になるのは縦の矢印',
  '横と斜めの矢印は、負の数を掛けた向きと同じになる',
  '２倍になるのは横の矢印、３倍になるのは斜めの矢印',
 ],2,index=>{
  const proposed=[[2,[1,0],3,[0,1]],[-2,[1,0],-3,[1,1]],[2,[1,0],3,[1,1]]][index];
  const [first,u,second,v]=proposed;
  return [
   '選んだ二本を鏡に通すと '+table([vector(mirror,u),vector(mirror,v)])+'。選んだ倍率で伸ばした結果は '+table([u.map(x=>x*first),v.map(x=>x*second)])+' です。',
   '横向きの矢印なら横の長さだけが２倍になります。横と縦が同じ長さの斜めの矢印なら、横も縦も３倍になります。',
  ];
 }),
 diagonal:trial([
  '横と斜めをこの順で並べ、２倍、３倍と書く',
  '斜めと横をこの順で並べ、２倍、３倍と書く',
  '横と二倍の長さの横を並べ、２倍、２倍と書く',
 ],0,index=>{
  const {basis}=mirrorInBasis(index===1);
  const p=index===2?[[1,2],[0,0]]:basis;
  const d=index===2?[[2,0],[0,2]]:[[2,0],[0,3]];
  return [
   '鏡を通した表は '+table(multiplyMatrices(mirror,p))+'、選んだ倍率を掛けた表は '+table(multiplyMatrices(p,d))+' です。',
   index===2?'二本とも横を向きます。横だけをいくら足しても縦に進む矢印は作れません。':
    index===1?'斜めを先に置いたので、倍率は３、２の順で合わせます。２、３の順では表が違います。':
     '二本が別々の線を向いているので、長さを変えて組み合わせ、庭の平面のどこへでも進めます。',
  ];
 }),
 repeat:trial([
  '横と斜めに分け、２倍と３倍を３回分足して６倍と９倍にする',
  '横と斜めに分け、２倍と３倍を３回掛けて８倍と27倍にする',
  '横と縦に分けたまま、横を８倍、縦を27倍にする',
 ],1,index=>{
  const {basis,inverse,diagonal}=mirrorInBasis(false);
  const input=[2,1];
  const coordinates=vector(inverse,input);
  const results=[vector(basis,[6*coordinates[0],9*coordinates[1]]),vector(basis,vector(cubic(diagonal),coordinates)),[8*input[0],27*input[1]]];
  return [
   '入力 '+table([input])+' を選んだ方法で３回変換すると '+table([results[index]])+' です。鏡 A を実際に３回通すと '+table([vector(cubic(mirror),input)])+' になります。',
   '最初の向きは横と斜めが一本ずつです。鏡を通すたびにその二方向を保つので、３回分を掛けた横と斜めを最後に足します。',
  ];
 }),
 comparison:trial([
  '二つの鏡で２倍になる向きがあるので、どちらも二本を選べる',
  '二つの鏡は倍率が一つなので、どちらからも二本を選べない',
  'Bでは横だけが２倍になり、Cでは横と縦も２倍になる',
 ],2,index=>{
  const vertical=[0,1];
  const fromB=vector([[2,1],[0,2]],vertical),fromC=vector([[2,0],[0,2]],vertical);
  return [
   ['倍率が同じでも、同じ方向の矢印しか選べない鏡があります。','Cではすべての方向が２倍になります。例えば横と縦の二本を選べます。','Bで２倍になるのは横だけですが、Cなら斜めの矢印も２倍になります。'][index],
   '縦の矢印 '+table([vertical])+' は、Bで '+table([fromB])+'、Cで '+table([fromC])+' になります。Bでは横にも光がずれます。',
  ];
 }),
 reversed:trial([
  '斜めを先に置いたので、倍率も３、２の順にする',
  '斜めを先に置いても、倍率は前の２、３の順を保つ',
  '二本が直角にならないので、順を替えると使えなくなる',
 ],0,index=>{
  const {basis,diagonal}=mirrorInBasis(true);
  return [
   '並べ替えた向きの表は '+table(basis)+'。倍率の表は '+table(diagonal)+' です。',
   index===2?'二本が同じ線を向いていなければ、組み合わせて平面を表せます。':
    '先に倍率３の方向、次に倍率２の方向を置きます。それぞれの座標はその倍率で伸び、他方には混ざりません。',
  ];
 }),
};
