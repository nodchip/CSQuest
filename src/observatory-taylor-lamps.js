import {geometricLampSum} from './observatory-light-limits.js';

export function taylorPolynomial(derivatives,delta){
 let monomial=1;
 return derivatives.reduce((sum,value,k)=>{
  if(k>0)monomial*=delta/k;
  return sum+value*monomial;
 },0);
}

export function taylorErrorLimit(maxDerivative,delta,degree){
 let factor=Math.abs(delta);
 for(let k=2;k<=degree+1;k++)factor*=Math.abs(delta)/k;
 return maxDerivative*factor;
}

const allOnes=degree=>Array(degree+1).fill(1);
const sinAtZero=[0,1,0,-1,0,1];
const expRows=[0,1,2,3].map(degree=>{
 const approximate=taylorPolynomial(allOnes(degree),0.25);
 return [degree,approximate,Math.exp(0.25)-approximate];
});
const sinRows=[1,3,5].map(degree=>{
 const approximate=taylorPolynomial(sinAtZero.slice(0,degree+1),0.5);
 return [degree,approximate,Math.abs(Math.sin(0.5)-approximate)];
});
const fmt=value=>value.toFixed(6);

function trial(choices,answer,describe){
 return {choices,answer,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['試す札を一つ選びましょう。']};
  return {ok:selected[0]===answer,...describe(selected[0])};
 }};
}

export const taylorLampTrials={
 coefficients:trial([
  'cₖ = f の k 階導関数の a での値を k! で割ったもの',
  'cₖ = f(a)。どの次数も同じでよい',
  'cₖ = f の k 階導関数の a での値。階乗で割らない',
 ],0,index=>({lines:[
  ['k 回微分すると中心 a で k 次の項だけが残り、値は k! cₖ になります。','中心での値が決めるのは定数項だけです。各次数を求めるにはその次数の微分を使います。','例えば c₂(t−a)² を二度微分すると 2c₂。中心の二階導関数の値を２で割る必要があります。'][index],
  '値、傾き、二階の導関数、と順に合わせると、c₀=f(a)、c₁=f′(a)、c₂=f″(a)/2! と決まります。こうして有限個の項を取ったものがテイラー多項式、すべての次数を並べたものがテイラー級数です。',
 ]})),
 exponential:trial([
  'eˣ の０での値は１でも、一度微分すると中心での値は０になる。したがって近似は１のまま',
  'eˣ は何度微分しても eˣ。中心０では毎回１なので、３次の近似は 1 + x + x²/2 + x³/6',
  '３次を取り入れた時点で、中心からどれだけ離れても元の指数関数に厳密に一致する',
 ],1,index=>({lines:[
  ['指数関数 eˣ は微分しても式が変わらず、中心０の値も１です。','級数の一般項は x の k 乗を k! で割ったもの。まず４項で x=0.25 の近似を求めます。','有限個の項で作る多項式では、中心を離れたところの値は一般に近似になります。'][index],
  'x=0.25 での厳密な eˣ は約 '+fmt(Math.exp(0.25))+'、３次の近似は '+fmt(expRows[3][1])+'、誤差の絶対値は約 '+fmt(expRows[3][2])+' です。誤差欄の e-6 のような表記は、10 の −6 乗を掛ける意味です。',
 ],plot:{caption:'x = 0.25 での指数関数の近似',rows:expRows}})),
 remainder:trial([
  'x=0.25 の１か所でたまたま小さかったので、どこでも同じ誤差である',
  '項をもう一つ取ったときの値だけで、どんな関数の誤差も厳密に分かる',
  '0 から x までの４階導関数の大きさを M で抑え、誤差を M × |x|⁴ / 4! 以下と見積もる',
 ],2,index=>({lines:[
  ['中心との距離が変わると、同じ多項式でも誤差が変わります。','ここでは四回変わり方を調べた値が、区間の中でどれだけ大きくなれるかから、残りのずれの上限を求めます。','x=0.25 では４階導関数の最大値は exp(0.25) です。計算した上限と実際の誤差を比べます。'][index],
  'x=0.25 の誤差の上限は約 '+taylorErrorLimit(Math.exp(0.25),0.25,3).toFixed(8)+'。x=1.5 では同じ３次でも実際の誤差は約 '+fmt(Math.exp(1.5)-taylorPolynomial(allOnes(3),1.5))+' です。次数のほか、中心との距離を見ます。',
  'eˣ の場合、x を一つ固定して次数を上げると、誤差上限の |x| のべきに対して分母の階乗が速く増えます。どの実数 x でも残りは０に近づき、級数は eˣ になります。',
 ]})),
 sine:trial([
  'sin x、cos x、−sin x、−cos x と巡る。中心０で偶数の項が消え、５次までなら x − x³/6 + x⁵/120',
  'すべての階の導関数が０。近似はいつも０になる',
  '偶数も奇数も残り、すべての符号が正になる',
 ],0,index=>({lines:[
  ['０での順番は 0、1、0、−1、0、1。係数を作るときは階乗で割ります。','sin 0 は０でも、一階導関数 cos x は中心で１です。','二階導関数は −sin x、三階は −cos x。符号と０になる次数が交互に現れます。'][index],
  'x=0.5 ラジアンで sin x は約 '+fmt(Math.sin(0.5))+'。５次までの近似は '+fmt(sinRows[2][1])+' で、６階導関数の大きさが１以下なので誤差は 0.5⁶ / 6! 以下です。',
 ],plot:{caption:'x = 0.5 での正弦の近似',rows:sinRows}})),
 centered:trial([
  '中心を１に変えても係数は１、１、1/2 のまま。x をそのまま使う',
  '中心での値と各導関数は e。ずれ x−1 を使い、２次までなら e × (1 + (x−1) + (x−1)²/2)',
  '中心を１にすると x−1 だけを残し、値はいつでも０に近づく',
 ],1,index=>({lines:[
  ['係数は新しい中心 x=1 の導関数で決めます。中心での値 e も合わせます。','近似は中心そのものに代入して一致し、近くの値も合わせます。','中心での値は e なので、定数項も必要です。'][index],
  'x=1.25 で中心１の２次は約 '+fmt(taylorPolynomial(Array(3).fill(Math.E),0.25))+'、中心０の２次は '+fmt(taylorPolynomial(allOnes(2),1.25))+'。厳密な値は約 '+fmt(Math.exp(1.25))+' です。',
 ]})),
 radius:trial([
  '分母が０の x=1 だけを除けば、１ + x + x² + … は全ての x で元の関数に収束する',
  'x=−1 は関数が 1/2 になるので、１と０が交互の部分和も 1/2 に収束する',
  '部分和の残りが xⁿ⁺¹ / (1−x)。|x|<1 のとき０へ近づき、x=−1 の部分和は収束しない',
 ],2,index=>({lines:[
  ['例えば x=−1 では関数が定義されますが、部分和は二つの値を往復します。','二つの値の平均が 1/2 でも、部分和は 1/2 に近づいていません。','有限個の等比和を元の関数から引き、残りが０に近づく条件を調べます。'][index],
  'x=0.5 の３次の部分和は '+(1+geometricLampSum(0.5,3))+'、関数は２。x=−1 の部分和は１、０、１、０と続きます。この例では収束半径は１で、両端は含みません。',
  '一般にテイラー級数を作れることと、ある点で級数が元の関数に一致することは別に確かめます。',
 ]})),
};

export function drawTaylorComparison(report,data){
 if(!data)return;
 const contents=data.rows.map(([degree,approximate,error])=>'<tr><th scope="row">'+degree+'</th><td>'+fmt(approximate)+'</td><td>'+error.toExponential(2)+'</td></tr>').join('');
 report.insertAdjacentHTML('beforeend','<table class="quest-study-table"><caption>'+data.caption+'</caption><thead><tr><th scope="col">次数</th><th scope="col">近似</th><th scope="col">誤差</th></tr></thead><tbody>'+contents+'</tbody></table>');
}
