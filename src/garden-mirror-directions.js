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
  'λ²+5λ+6。行列の対角成分の和をそのまま λ の係数にする',
  'λ²−5λ+6。(λ−2)(λ−3) を展開する',
  'λ²−5λ+5。二つの対角成分の積から、右上の１を引く',
 ],1,index=>{
  const [b,c]=characteristicCoefficients(mirror);
  const value=[[5,6],[b,c],[b,5]][index];
  return [
   '選んだ式の λ の係数は '+value[0]+'、定数項は '+value[1]+' です。',
   'λI−A の対角は λ−2 と λ−3 です。非対角成分の積は (−1)×0=0。行列式を展開すると λ²−5λ+6 です。',
  ];
 }),
 kernel:trial([
  '固有値は２、３。それぞれ (1,0) と (0,1) が固有方向',
  '固有値は−２、−３。正の値では式が零にならない',
  '固有値は２、３。λ=2 では y=0、λ=3 では y=x',
 ],2,index=>{
  const proposed=[[2,[1,0],3,[0,1]],[-2,[1,0],-3,[1,1]],[2,[1,0],3,[1,1]]][index];
  const [first,u,second,v]=proposed;
  return [
   '選んだ二本を鏡に通すと '+table([vector(mirror,u),vector(mirror,v)])+'。選んだ倍率で伸ばした結果は '+table([u.map(x=>x*first),v.map(x=>x*second)])+' です。',
   '式の根２と３を順に使います。(A−2I)v=0 なら y=0、(A−3I)v=0 なら y=x。これらの線の上で、長さが０でない矢印は鏡を通っても同じ線の上に残ります。',
  ];
 }),
 diagonal:trial([
  'P の列は (1,0)、(1,1) の順。D の対角は 2、3 の順',
  'P の列は (1,1)、(1,0) の順。D の対角は 2、3 の順',
  'P の列は (1,0)、(2,0) の順。D の対角は 2、2 の順',
 ],0,index=>{
  const {basis}=mirrorInBasis(index===1);
  const p=index===2?[[1,2],[0,0]]:basis;
  const d=index===2?[[2,0],[0,2]]:[[2,0],[0,3]];
  return [
   '選んだ札では AP の行は '+table(multiplyMatrices(mirror,p))+'、PD の行は '+table(multiplyMatrices(p,d))+' です。',
   index===2?'AP=PD でも、列が同じ方向で P の逆行列がありません。二本で平面を表せません。':
    '列が独立で、各列に対応する倍率が同じ順なら AP=PD。これを P⁻¹AP=D と書けます。',
  ];
 }),
 repeat:trial([
  '固有方向の成分を毎回２と３倍するので、３回ではそれぞれを６と９倍する',
  '固有方向の成分を毎回２と３倍するので、３回ではそれぞれを８と27倍する',
  'もとの横と縦の座標を、基底を変えずにそれぞれ８と27倍する',
 ],1,index=>{
  const {basis,inverse,diagonal}=mirrorInBasis(false);
  const input=[2,1];
  const coordinates=vector(inverse,input);
  const results=[vector(basis,[6*coordinates[0],9*coordinates[1]]),vector(basis,vector(cubic(diagonal),coordinates)),[8*input[0],27*input[1]]];
  return [
   '入力 '+table([input])+' を選んだ方法で３回変換すると '+table([results[index]])+' です。鏡 A を実際に３回通すと '+table([vector(cubic(mirror),input)])+' になります。',
   '固有基底での成分は初め (1,1)。変換を繰り返してもこの二方向は混ざりません。各倍率を３乗してから、もとの座標に戻します。',
  ];
 }),
 comparison:trial([
  '同じ特性多項式なので、どちらも平面を表す二つの固有方向を選べる',
  '重根があるので、どちらも対角化できない',
  '同じ固有値でも、B の固有空間は直線、C の固有空間は平面なので、C だけ対角化できる',
 ],2,index=>[
  ['重根の回数だけでは、独立な固有方向の本数が分かりません。','C ではすべての方向が２倍されます。例えば横と縦の二本を選べます。','同じ根でも、(B−2I) と (C−2I) の零空間は異なります。'][index],
  'B−2I の上の行は (0,1) なので y=0 が必要です。C−2I の値はすべて零なので任意の (x,y) を使えます。',
  'n 個の数で表す場合は、互いの組み合わせでは作れない矢印を n 本選べれば、その向きごとの倍率だけで鏡の働きを表せます。',
 ]),
 reversed:trial([
  '基底を (1,1)、(1,0) の順にすると、D の対角も 3、2 の順になる',
  '基底の順序を逆にしても、D の対角は常に 2、3 の順になる',
  '二つの方向は直交していないので、順序を逆にすると基底にはならない',
 ],0,index=>{
  const {basis,diagonal}=mirrorInBasis(true);
  return [
   '並べ替えた P の行は '+table(basis)+'。この基底で P⁻¹AP を計算すると、行は '+table(diagonal)+' です。',
   index===2?'二本が独立なら基底になります。固有基底は直交している必要はありません。':
    '先に倍率３の方向、次に倍率２の方向を置きます。それぞれの座標はその倍率で伸び、他方には混ざりません。',
  ];
 }),
};
