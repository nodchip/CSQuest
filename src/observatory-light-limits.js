export function reciprocalLimitIndex(tolerance){
 return Math.floor(1/tolerance)+1;
}

export function geometricLampSum(r,n){
 return r===1?n:r*(1-r**n)/(1-r);
}

export function harmonicBlock(k){
 const to=2**k,from=to/2+1;
 let total=0;
 for(let n=from;n<=to;n++)total+=1/n;
 return {from,to,total,bound:(to-from+1)/to};
}

function trial(choices,answer,describe){
 return {choices,answer,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['試す札を一つ選びましょう。']};
  return {ok:selected[0]===answer,...describe(selected[0])};
 }};
}

export const lightLimitTrials={
 order:trial([
  '二つとも同じ自然数の集合を作るので、数列としても同じ',
  '値を集めた集合はどちらも正の整数全体。順番と繰り返しが違うため、数列は別',
  '１が何度も出る数列では、異なる値は有限個になる',
 ],1,index=>({lines:[
  ['集合では、１が最初に出るか三番目にも出るかは区別しません。数列では項番号ごとの値を区別します。','各番号にどの値があるか比べると、三番目は普通の並びで３、交互の並びで１です。','交互の並びにも、偶数番目に２、３、４と１以外の値がすべて出ます。'][index],
  '数列は、各正の整数 n に項の値 aₙ を対応づける規則。調べた最初の数項だけで、無限に続く二つの数列が等しいとは決まりません。',
 ],plot:{caption:'二つの並びの最初の６項',columns:['項番号','順番に並べる','１を間に入れる'],rows:[1,2,3,4,5,6].map(n=>[n,n,n%2?1:n/2+1])}})),
 sequence:trial([
  'どんな正の幅 ε に対しても、N = ⌊1/ε⌋ + 1 以降の全ての項が０から ε 未満の距離に入る',
  'N = ⌊1/ε⌋ で必ず十分。境界に等しい項を入れても「ε 未満」になる',
  '幅に合わせて一つ近い項を見つければ十分。あとに続く項は調べなくてもよい',
 ],0,index=>({lines:[
  ['ε を先に受け取り、1/ε より大きい整数 N を選びます。','例えば ε = 1/4 で N=4 にすると、４番目の距離は 1/4。幅未満にするには５番目からです。','極限では、幅に合う N を決めたら、N 以降の全ての項が入ることを示します。'][index],
  'n ≥ N なら 0 < 1/n ≤ 1/N < ε。どんな ε > 0 にも N を作れるので 1/n は０に収束します。例えば ε = 1/4 なら N = '+reciprocalLimitIndex(1/4)+'、ε = 1/10 なら N = '+reciprocalLimitIndex(1/10)+' です。',
 ]})),
 functionLimit:trial([
  'x = 2 のときだけ x² = 4 を示す',
  '幅 ε を一度だけ 1 にして、条件を確かめる',
  '任意の正の ε に対し、δ を 1 と ε/5 の小さい方にする。0 < |x−2| < δ で |x+2| < 5 を使う',
 ],2,index=>({lines:[
  ['極限では、x=2 そのもの以外の、２に近い x の出力を確かめます。','１よりずっと小さい幅でも、入力の幅 δ を選んで出力が入ることを示します。','入力が２から１未満離れているので 1 < x < 3、したがって |x+2| < 5 です。'][index],
  '|x²−4| = |x−2| × |x+2| < 5δ ≤ ε。この選び方でどの正の ε にも応じられるので、x が２に近づくとき x² の極限は４です。',
 ]})),
 geometric:trial([
  '足す量 1/2ⁿ が０に近づくので、合計も０に近づく',
  'n 項までの和は 1−1/2ⁿ。差し引きで中の項を消せるので、和は１に近づく',
  'n 項までの和はいつでも１。翌日以降の量は正のままだが、有限回で１ちょうどになる',
 ],1,index=>({lines:[
  ['各日に足す量と、初日からの合計は別の数列です。','Sₙ を２倍した式は先頭に１が出て、最後の 1/2ⁿ が消えます。そこから元の式を引くと Sₙ = 1 − 1/2ⁿ です。','各項は正なので、何日かで止めると後の日の分が残ります。'][index],
  '級数の和は、部分和 Sₙ の極限として定めます。ここでは残りの 1/2ⁿ が０に近づくので、級数の和は１です。一般の等比級数では比 r の絶対値が１未満なら、rⁿ が０に収束します。',
 ],plot:{caption:'半分ずつ足したときの部分和',columns:['項番号','足す量','合計'],rows:[1,2,3,4].map(n=>[n,2**(-n),geometricLampSum(0.5,n)])}})),
 harmonic:trial([
  '1/n は０に収束するので、どんな足し方でも合計は有限',
  '最初の数日の和が小さいから、将来の上限もそのまま小さい',
  '２、３〜４、５〜８という区間ごとに合計が少なくとも 1/2。何区間も足せば上限を超える',
 ],2,index=>({lines:[
  ['項が０に近づくことは収束する級数に必要ですが、それだけでは部分和の収束を保証しません。','有限の途中結果だけでは、その先を含む和の上限を決められません。','区間 j は 2ʲ⁻¹ 個の項を含み、各項は 1/2ʲ 以上。掛けると区間ごとに 1/2 以上を足します。'][index],
  '1 も足すので、2ʲ 番目までの合計は少なくとも 1 + j/2。どんな上限も越えられ、調和級数は発散します。数列 (−1)ⁿ も発散しますが、こちらは−１と１を往復して一つの値に近づかないためです。',
 ],plot:{caption:'調和級数を区間に分けたときの下限',columns:['最初の項','最後の項','和の下限'],rows:[1,2,3,4].map(k=>{const row=harmonicBlock(k);return [row.from,row.to,row.bound];})}})),
 techniques:trial([
  '(x²−4)/(x−2) は x≠2 で約分する。(1−cos x)/x² で x が０に近づくときは条件を確かめ、分子と分母を別々に２回微分する',
  '分子だけを微分して、約分できる比も余弦を含む比も同じように求める',
  'どちらも分子と分母にそのまま値を入れると 0/0。両方の極限は０',
 ],0,index=>({lines:[
  ['約分で x+2 になり、最初の極限は４。余弦の例は１回目が sin x / (2x)、２回目が cos x / 2 で、極限は 1/2 です。','分けて書いた上と下の式がどちらも０に近づく場合、この見本では上の変わり方と下の変わり方を別々に求めてから割れます。先に割った式全体の変わり方を求める操作とは異なります。','0/0 は不定形で、値を表しません。式を変形するか、条件がそろうとき定理を使います。'][index],
  '余弦の二つの段階では、分子と分母がともに０に近づき、極限点以外の近くでそれぞれ微分可能で、分母の導関数は０になりません。二回目の微分後の比には極限があるので、前の比にも同じ値が得られます。',
 ]})),
};

export function drawLightLimitTable(report,data){
 if(!data)return;
 const columns=data.columns.map(label=>'<th scope="col">'+label+'</th>').join('');
 const rows=data.rows.map(([label,...values])=>'<tr><th scope="row">'+label+'</th>'+values.map(value=>'<td>'+value+'</td>').join('')+'</tr>').join('');
 report.insertAdjacentHTML('beforeend','<table class="quest-study-table"><caption>'+data.caption+'</caption><thead><tr>'+columns+'</tr></thead><tbody>'+rows+'</tbody></table>');
}
