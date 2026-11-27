import {nullspaceCases,nullspaceOutput} from './nullspace-gates.js';

const vector=values=>'('+values.join(', ')+')';
const candidates=[[1,-1,0],[-1,1,-1],[0,0,0],[1,-1,1]];
const zeros=candidates.flatMap((candidate,index)=>nullspaceOutput(0,candidate).every(x=>x===0)?[index]:[]);
const plane=[ [1,-1,0],[0,0,1] ];
const alternative=plane[0].map((value,index)=>value+plane[1][index]);
const particular=[1,0,0];

function trial(choices,answer,explain){
 return {choices,answer,run(selected){
  if(!selected.length)return {ok:false,lines:['試す式か、灯りの組を選びましょう。']};
  const ok=selected.length===answer.length&&answer.every(index=>selected.includes(index));
  return {ok,lines:explain(selected,ok)};
 }};
}

export const gateLightTrials={
 homogeneous:trial([
  '三つの灯りを行列に通し、二つの門でどちらも０になる条件を立てる。Ax = 0',
  '門が二つなので、各門から灯りの三成分を逆に計算する',
  '零にできるのは全部の灯りを消した場合だけとして、条件式は使わない',
 ],[0],(selected,ok)=>[
  ok?'門１は x+y、門２は y+z を受け取ります。この行列は三つの入力を二つの出力に写します。':'各行が一つの門に対応します。三つの入力を合わせて、それぞれの門に届く値を計算します。',
  '右辺の二つの成分がどちらも０の連立方程式を、同次連立方程式と呼びます。',
 ]),
 sample:trial(candidates.map(vector),zeros,(selected,ok)=>[
  ...selected.filter(index=>candidates[index]).map(index=>{
   const input=candidates[index],output=nullspaceOutput(0,input);
   return '灯り '+vector(input)+' を選ぶと、二つの門には '+vector(output)+' が届きます。';
  }),
  ok?'全消灯のほか、零でない組でも、足し合わせた信号を二つとも０にできます。':
   '灯りをどれか点けた状態でも、二つの門の値がどちらも０になる組を探します。全消灯も条件を満たします。',
 ]),
 line:trial([
  '零ベクトルと、試して通れた二組しか解はない',
  'ある実数 t に対して (t, −t, t)。どの t を選んでも二つの門が静かになる',
  '実数 s、t を独立に選び (s, −s, t)。三つ目の灯りは二つ目の門に影響しない',
 ],[1],(selected,ok)=>[
  'x+y=0 から y=−x。y+z=0 から z=−y=x。x を t と置くと、すべての解は (t,−t,t) です。',
  ok?'(1,−1,1) が張る直線です。この一本は零でないので基底になり、零空間の次元は１です。':
   '三つ目の灯りも、二つ目の門の信号に加わります。二つの条件を満たすには z も x と同じ値です。',
 ]),
 plane:trial([
  '(1, −1, 0) と (−1, 1, 0) の二本で十分',
  '(1, −1, 1) の一本で全部作れる',
  '(1, −1, 0) と (0, 0, 1) を独立に使う。それぞれの係数は実数から自由に選べる',
 ],[2],(selected,ok)=>[
  '今回は二つ目の式が一つ目の２倍です。x+y=0 の一つだけを守れば、残りの自由な値は x と z です。',
  ok?'選んだ二本を使うと (t,−t,s) をすべて表せます。互いの実数倍でもないので、零空間の次元は２です。':
   '互いの実数倍の二本では一方向しか作れません。たとえば横の二灯が消えて三灯目だけ点く (0,0,1) も必要です。',
  '三つの入力に対し、独立な行が２本なら零空間の次元は１、独立な行が１本なら次元は２です。行列の階数と零空間の次元を足すと、入力の次元３になります。',
 ]),
 perpendicular:trial([
  '零空間は行のすべてと直交するベクトルの集まり。行を組み合わせて作るどのベクトルにも直交する',
  '零空間は、行をどんな倍率でも伸ばして作れるベクトルの集まり',
  '二つの行のうち一つだけと直交すれば、両方の門が０になる',
 ],[0],(selected,ok)=>{
  const input=candidates[3],output=nullspaceOutput(0,input);
  return [
   '最初の行列で '+vector(input)+' と行１・行２との内積は、それぞれ '+output[0]+'、'+output[1]+' です。',
   ok?'行のどの線形結合との内積も０になります。零空間は、行が張る空間の直交補空間です。':
    '各門の信号が０になるには、対応するすべての行との内積が０になる必要があります。',
  ];
 }),
 shifted:trial([
  'x+y=0 のまま。全消灯でも二つの呼び鈴に 1 と 2 が届く',
  'x+y=1 と 2x+2y=2 として、(1,0,0) に静かになる組を足すと全部の解を表せる',
  '第一の門が1、第二の門が2なので、x=1、y=2、z=0 を唯一の解にする',
 ],[1],(selected,ok)=>[
  '今の行列では '+vector(particular)+' が出力 '+vector(nullspaceOutput(1,particular))+' を作り、全消灯は出力 '+vector(nullspaceOutput(1,[0,0,0]))+' です。',
  ok?'同じ出力を作る二つの入力の差は、行列を通すと零になります。だから解は、一つの解から零空間の分だけずらした集合です。':
   '必要なのは入力をその数字にすることではなく、二つの門に届く出力を 1 と 2 にすることです。',
  '零を含まないので、ずらした解の平面は部分空間になりません。',
 ]),
 dimension:trial([
  '札の選び方が変わるので、矢印が違えば次元は別になる',
  '三つの灯りに入力するので、基底の札が二枚でも次元は３',
  '基底の矢印を別の二本に替えても、作る空間は同じで次元は２。次元は基底のベクトルの数',
 ],[2],(selected,ok)=>[
  '元の基底は '+plane.map(vector).join(' と ')+'。前者に後者を足すと '+vector(alternative)+' です。',
  ok?'新しい組は '+vector(alternative)+' と '+vector(plane[1])+'。前者から後者を引けば元の一本に戻るので、同じ空間を張り、どちらの基底も二本です。':
   '灯りの入力は三つありますが、二つの門を零にするには値に約束があります。自由に選べる基底の係数は二つです。',
 ]),
};

const matricesByTrial={
 'msf-null-homogeneous':0,'msf-null-sample':0,'msf-null-line':0,'msf-null-plane':1,
 'msf-null-perpendicular':0,'msf-null-shifted':1,'msf-null-dimension':1,
};

export function gateMatrixMarkup(operationTrial){
 const {rows}=nullspaceCases[matricesByTrial[operationTrial]];
 return `<table class="quest-study-table"><caption>三つの灯りから門への係数</caption><thead><tr><th scope="col">門</th><th scope="col">x</th><th scope="col">y</th><th scope="col">z</th></tr></thead><tbody>${rows.map((row,index)=>`<tr><th scope="row">${index+1}</th>${row.map(value=>`<td>${value}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
}
