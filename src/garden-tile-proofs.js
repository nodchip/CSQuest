export function tileLength(n){
 for(let b=0;7*b<=n;b++){
  const remaining=n-7*b;
  if(remaining%4===0)return [remaining/4,b];
 }
 return null;
}

function order(choices,answer,hint){
 return {choices,answer,run(selected){
  const ok=selected.length===answer.length&&answer.every((card,index)=>selected[index]===card);
  return {ok,lines:ok?answer.map(index=>choices[index]):[hint]};
 }};
}

function trial(choices,answer,describe){
 return {choices,answer,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['試す札を一つ選びましょう。']};
  return {ok:selected[0]===answer,...describe(selected[0])};
 }};
}

const lengths=[17,18,19,20,21,22,23].map(n=>{
 const pieces=tileLength(n);
 return [n,pieces?pieces[0]+'本': 'なし',pieces?pieces[1]+'本':'なし'];
});

export const tileProofTrials={
 direct:order([
  '和は 2(a+b+1) になる',
  '和が偶数だと先に仮定し、二つが奇数であると結論する',
  '二つの奇数を 2a+1、2b+1 と置く。a、b は整数',
  'a+b+1 は整数なので、和は２の整数倍。したがって偶数',
 ],[2,0,3],'与えられた奇数の条件から始めます。和を２の整数倍の形に直し、どこで整数だと言えるかを確認します。'),
 parity:trial([
  '対偶を示す。n が奇数なら n=2k+1。n²=2(2k²+2k)+1 なので奇数',
  '逆を示す。n が偶数なら n² は偶数なので、これだけで最初の主張も成り立つ',
  'n² が奇数なら n が奇数だと示す。この主張が自動で対偶になる',
 ],0,index=>({lines:[
  ['結論を否定した「n が奇数」から、仮定を否定した「n² が奇数」を導きます。','元の主張で仮定と結論を入れ替えた逆は、元と同値とは限りません。','元の仮定と結論を否定するだけでは、対偶になりません。順番も入れ替えます。'][index],
  '整数では、偶数でないことは奇数であることです。n² が偶数なら n は偶数という主張は、その対偶を直接証明することで示せます。',
 ]})),
 contradiction:order([
  'p=2k と書くと q²=2k²。前と同じ偶奇の性質から q も偶数',
  '辺１の正方形の対角線 √2 が有理数だと仮定し、互いに素な整数 p,q の比 p/q で表す。q は正',
  '√2 を小数で数桁書けば、どの分数にもならないと結論できる',
  '二乗して p²=2q²。p² が偶数なので p は偶数',
  'p と q の両方が２で割れ、互いに素という条件と矛盾する。√2 は無理数',
 ],[1,3,0,4],'主張の反対を仮定し、p が偶数と分かってから式に入れ直します。最後に、二つが互いに素だったことと比べます。'),
 ordinary:trial([
  'いくつかの正方形が作れたので、それ以上もすべて正方形になる',
  'n=0 の和０から始め、n=k で和が k² と仮定する。次の奇数 2k+1 を足すと (k+1)²',
  'はじめに n=k+1 の和が (k+1)² と仮定し、同じ結果を確認する',
 ],1,index=>({lines:[
  ['例は予想を作る手がかりです。一つずつ次に進める理由を示します。','０段が確かめられ、一つ前の段の式だけから次を作るので、普通の帰納法を適用できます。','次の段の式はまだ示す結論です。仮定として使うのは一つ前の式です。'][index],
  '一辺 k の正方形に、右と上の辺に各 k 枚と角１枚を加えると、一辺 k+1 の正方形になります。最初の k 個の奇数の和 k² に 2k+1 を足す計算と対応します。',
 ]})),
 strong:trial([
  '18だけを作り、次の整数 n の前に n−1 が作れれば、長さ１の部品を足す',
  '18、19、20、21 の四例を作れたので、どんな整数でも引き続き作れる',
  '18〜21 を基底にする。n≥22 では、より短い n−4 を作れると仮定し、長さ４を一つ足す',
 ],2,index=>({lines:[
  ['使える部品は長さ４と７です。長さ１を足すことはできません。','基底を四つ作っただけでは、その次に進める理由がありません。','どの n≥22 でも n−4 は18以上で n より小さいため、強い帰納法の仮定に含まれます。'][index],
  '基底は 18=4+7+7、19=4+4+4+7、20=4×5、21=7×3。これより大きい各 n では n−4 の作り方から進めます。17には作り方がありません。',
 ],plot:lengths})),
 choose:trial([
  'どの計画でも、主張をいくつか試して結果が合えば同じ証明になる',
  '定義から奇数の和は直接、√2 を分数としたときの矛盾は背理法、一つ前だけを使う平方の式は普通の帰納法、４つ前を使う部品の長さは強い帰納法',
  '背理法では結論を先に真と置き、強い帰納法は普通の帰納法より必ず多くの定理を証明できる',
 ],1,index=>({lines:[
  ['どのような仮定から始め、どの主張を導いて終えるかを見ると、異なる証明を識別できます。','使える仮定の形から、その問題に合う証明の道筋を選びます。どの問題にも一つしか証明法がないわけではありません。','背理法は結論を否定して矛盾を導きます。普通の帰納法と強い帰納法は、自然数で使うとき、互いに説明できる原理です。'][index],
  '普通の帰納法は一つ前の主張を仮定します。「そこまでの全てが成り立つ」という主張を普通の帰納法で示せば、強い帰納法と同じ主張を扱えます。強い帰納法では、その場で必要な小さい値を直接使えます。',
 ]})),
};

export function drawTileLengths(report,rows){
 if(!rows)return;
 const cells=rows.map(([n,a,b])=>'<tr><th scope="row">'+n+'</th><td>'+a+'</td><td>'+b+'</td></tr>').join('');
 report.insertAdjacentHTML('beforeend','<table class="quest-study-table"><caption>長さ４と７の部品で作る例</caption><thead><tr><th scope="col">長さ</th><th scope="col">４</th><th scope="col">７</th></tr></thead><tbody>'+cells+'</tbody></table>');
}
