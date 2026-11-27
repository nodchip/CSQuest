import {searchTrace,worstComparisons} from './search-growth.js';

export function gardenBoardWork(n){
 return 3*n*n+2*n+1;
}

export function gardenTrayWork(n){
 return {merge:12*n*Math.log2(n),pairs:n*n};
}

const table=(caption,columns,rows)=>({caption,columns,rows});
const exactTable=table('庭の照合で使う回数',['札の数 n','組の確認','札の確認','準備','合計'],
 [1,2,3].map(n=>[n,3*n*n,2*n,1,gardenBoardWork(n)]));
const upperTable=table('上界を使い始める場所',['n','実際','4n²','6n²'],
 [1,2,3,4].map(n=>[n,gardenBoardWork(n),4*n*n,6*n*n]));
const trayTable=table('二つの棚の回数',['n','分けて合流','全組を照合'],
 [16,64,128,256].map(n=>{const {merge,pairs}=gardenTrayWork(n);return [n,merge,pairs];}));
const searchTable=table('整列済みの札での比較回数',['n','先頭にある・順番','最悪・順番','最悪・半分'],
 [8,32,64].map(n=>[n,searchTrace(n,2,'linear').visited.length,worstComparisons(n,'linear'),worstComparisons(n,'binary')]));

function trial(choices,answer,hints,plot){
 return {choices,answer,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['確かめる札を一つ選びましょう。']};
  return {ok:selected[0]===answer,lines:[hints[selected[0]]],plot};
 }};
}

export const gardenGrowthTrials={
 exact:trial([
  'n² + 5n 回',
  '3n² + 2n + 1 回',
  '3n² 回',
 ],1,[
  'どの組も 3 回ずつなので、組の個数に 3 を掛けます。札の確認と準備は別に足します。',
  'n 枚と n 枚の組は n² 通りです。組の確認を 3 回、各札を 2 回、準備を 1 回とすると、合計は 3n² + 2n + 1 回です。たとえば n = 2 なら 12 + 4 + 1 = 17 回。',
  '組の確認の 3n² 回に加え、札の確認と準備も回数に含めます。',
 ],exactTable),
 bounds:trial([
  '上界 C = 4、開始 n₀ = 3。下界には c = 3 を使える',
  '上界 C = 4、開始 n₀ = 1。下界には c = 3 を使える',
  '上界 C = 6、開始 n₀ = 1。下界には c = 4 を全ての n ≥ 3 で使える',
 ],0,[
  'n ≥ 3 では 2/n + 1/n² ≤ 2/3 + 1/9 < 1。よって T(n) ≤ 4n² です。T(n) ≥ 3n² は n ≥ 1 で成り立ちます。より大きい 6 を使えば n = 1 から上界を示せます。',
  'n = 1 では T(1) = 6、4n² = 4 で、開始点ですでに上界を超えます。',
  '6n² は n ≥ 1 で上界になります。ただし n = 3 では T(3) = 34、4n² = 36 なので、4n² を下界にはできません。',
 ],upperTable),
 quantifiers:trial([
  'どんな正の C でも、ある n で T(n) ≤ C × n² を確かめる',
  'n を一つずつ選び、そのたびに新しい C を決めて上界にする',
  '正の定数 C と開始点 n₀ を先に決め、全ての n ≥ n₀ で T(n) ≤ C × n² を示す',
 ],2,[
  '必要なのはどんな係数でも使えることではありません。一つの係数と開始点を選び、それ以降すべてに通用させます。',
  'n ごとに C を変えると、比較したい増え方も C に入ってしまいます。係数と開始点は先に固定します。',
  'O(n²) の意味は「ある C > 0 と n₀ があり、以後すべてで T(n) ≤ C × n²」です。Ω のときは不等号を逆にし、Θ では二種類の定数で上と下を押さえます。',
 ]),
 tight:trial([
  'T は O(n³) でもあるが、上界と下界が同じ次数になる Θ(n²) のほうが詳しい',
  'T は O(n³) なので、n³ を下界にもできて Θ(n³) になる',
  'T は Θ(n²) なので、全ての n で T(n) = n² と書ける',
 ],0,[
  'n ≥ 1 では 6n² ≤ 6n³ で、O(n³) も正しい上界です。T(n)/n³ ≤ 6/n は 0 に近づくので、正の定数倍の n³ を最終的な下界にすることはできません。',
  '上界だけでは下界は決まりません。T(n)/n³ ≤ 6/n なので、どんな正の c を選んでも n > 6/c で T(n) < c × n³ です。',
  'Θ は二つの定数で挟めるという主張です。たとえば n = 1 で T(1) = 6 ですが、n² = 1 です。',
 ]),
 crossover:trial([
  'n = 64 で全組のほうが少ないため、次からも全組のほうが少ない',
  'n = 128 から、2 のべきが増えていく限り分けて合流するほうが少ない',
  'n = 128 の結果だけから、別の道具や全ての分け方でも実際の時間が短いと言える',
 ],1,[
  'n = 64 では 4,608 回と 4,096 回ですが、n = 128 では 10,752 回と 16,384 回に逆転します。',
  'n = 2ᵏ とおくと回数の比は 12k / 2ᵏ です。k = 7 で 84/128 < 1、次の比は今の比の (k + 1)/(2k) 倍で、k ≥ 2 なら 3/4 以下。以後はさらに 0 に近づきます。分けて合流する回数はこの範囲で n² より真に小さい増え方で、o(n²) と書けます。',
  '比べたのは 2 のべきの札の枚数に対する計算上の回数です。一回の動作にかかる時間や装置の差は測っていません。',
 ],trayTable),
 cases:trial([
  'O は最悪の場合という意味なので、先頭だけを探す作業には使えない',
  '先頭で見つかる例が一つあれば、どの札でも順番に 1 回で探せる',
  '順番に探すなら先頭は 1 回、最悪は n 回。どの回数を比べるか決めてから O や Θ を使う',
 ],2,[
  'O は関数の上界です。最良・最悪・ある分布での平均のうち、どの関数を評価するかは別に決めます。',
  '順に探して最後に見つかると n 回確認します。先頭の例だけから他の記録までは決まりません。',
  '順番に探す最良の場合は Θ(1)、最悪の場合は Θ(n) です。整列済みなら比較ごとに半分に絞る方法の最悪は Θ(log n)。実際の時間を比べるときは、整列や準備にかかる時間も別に確認します。',
 ],searchTable),
};
