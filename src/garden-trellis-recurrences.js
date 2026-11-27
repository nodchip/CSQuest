import {stairCounts} from './stair-recurrence.js';

const stairNumbers=[1,1,...stairCounts];

export function trellisStats(tree){
 if(tree===null)return {leaves:1,forks:0};
 const a=trellisStats(tree[0]),b=trellisStats(tree[1]);
 return {leaves:a.leaves+b.leaves,forks:1+a.forks+b.forks};
}

export function inspectTrellis(n){
 if(!Number.isSafeInteger(n)||n<1)throw new RangeError('札の枚数が不正です。');
 if(n===1)return 1;
 return 1+inspectTrellis(n/2)+inspectTrellis(n/2);
}

export function paintedTrellis(n){
 let gifts=1;
 for(let k=0;k<n;k++)gifts=3*gifts+2;
 return gifts;
}

const smallTree=[[null,null],null];
const branchTree=[smallTree,[null,null]];
const stats=trellisStats(branchTree);
const completeSizes=[1,2,4,8,16];
const proofOrder=[2,0,3];
const proofCards=[
 'n=2m とし、半分の m で点検回数は 2m−1 と仮定する。同じ大きさの二つの枝にその式を使う',
 '最初の５行で 2n−1 と一致したので、これより大きくしても必ず一致すると結論する',
 'n=1 で点検は１回で、式も 2×1−1=1 になることを確かめる',
 'n の最初の１回と二つの枝を足すと 1 + (2m−1) + (2m−1) = 4m−1 = 2n−1。２のべき乗のどの段でも成り立つ',
];
const proof={choices:proofCards,answer:proofOrder,run(selected){
 const ok=selected.length===proofOrder.length&&proofOrder.every((card,index)=>selected[index]===card);
 return {ok,lines:ok?proofOrder.map(index=>proofCards[index]):['基底の n=1 を確かめてから、一段小さい m の結果を使って n=2m を示します。表で数例を試しただけでは、すべての段に成り立つことを示せません。']};
}};

function trial(choices,answer,describe){
 return {choices,answer,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['試す札を一つ選びましょう。']};
  return {ok:selected[0]===answer,...describe(selected[0])};
 }};
}

export const trellisRecurrenceTrials={
 structures:trial([
  '先が終わる一枚の葉が基底。二つの小さい木の根をつないで分岐を作る。分岐をたどって、葉と分岐の数を求める',
  '木は必ず三つの枝に分かれる。葉は基底として必要ない',
  '小さい木がいくつあるかにかかわらず、葉と分岐は常に同じ数になる',
 ],0,index=>({lines:[
  ['葉で止まり、分岐に来たら左右に同じことをします。木そのものの作り方と数え方が対応します。','葉が基底なので、その先にもう一度分岐を作る必要はありません。この模型の各分岐は子を二つ持ちます。','葉だけの木は葉１、分岐０。小さい木をつなぐとどう変わるか比べます。'][index],
  '二つの小さい木をつなぐと、葉は左右の葉の数の和、分岐は左右の分岐の和に１を足します。左に葉３・分岐２、右に葉２・分岐１の木なら、葉は '+stats.leaves+'、分岐は '+stats.forks+' です。',
 ]})),
 structural:trial([
  '大きい木ですでに式が成り立つと仮定し、それが大きい木で成り立つと結論する',
  '葉だけの木で確かめ、分岐では左右の小さい木で成り立つと仮定する。新しく増える分岐１個と葉の数を比べる',
  'きれいに左右が同じ大きさの木でだけ確かめれば、形の違う木にも成り立つ',
 ],1,index=>({lines:[
  ['使ってよい仮定は、作り方で直接使う小さい木についてです。大きい木の結論を先に仮定できません。','最後に使った作り方が葉か分岐かを分け、どの形の木でも扱います。','左右の木が同じ大きさであるとする条件はありません。形が異なっても左右ごとに仮定を使います。'][index],
  '葉だけなら L=1、B=0。分岐では左右の仮定 L₁=B₁+1、L₂=B₂+1 から L=L₁+L₂=B₁+B₂+2。新しい分岐を含め B=B₁+B₂+1 なので L=B+1。この証明を構造的帰納法と呼びます。',
 ]})),
 stairs:trial([
  '最後の動きが１段か２段かに分けても、残る段数は同じなので二倍する',
  '０段には登り方が０通りなので、１段と２段だけを足す',
  '最後に１段なら残り n−1、最後に２段なら残り n−2。二組は重ならず全てを含むので足す',
 ],2,index=>({lines:[
  ['最後に動いた段数ぶんだけ残りが違います。二つの小さい問題の大きさは一つずれます。','０段に着くには、動かない一つの方法があります。それが２段を一度で登る場合に必要です。','最後の動きで分けると n≥2 で f(n)=f(n−1)+f(n−2)。初めの値は f(0)=1、f(1)=1 です。'][index],
  '３段は 1,1,1 と 1,2 と 2,1 の３通り。５段は f(4)+f(3)=5+3='+stairNumbers[5]+' 通りになります。',
 ],plot:{caption:'最後の動きから数えた階段の登り方',columns:['段数','通り数'],rows:stairNumbers.map((n,i)=>[i,n])}})),
 solve:trial([
  'Aᵢ=3Aᵢ₋₁+2 なら Bᵢ=Aᵢ+1 と置くと Bᵢ=3Bᵢ₋₁。B₀=2 なので Aᵢ=2×3ⁱ−1',
  '毎回２を足すので Aᵢ=1+2i。３を掛ける部分は定数になる',
  '最初が１なので Aᵢ=3ⁱ。追加の２個は最初の段だけに影響する',
 ],0,index=>({lines:[
  ['Aᵢ に１を足すと、前の A に１を足した量が３倍になります。一定の比で増える式になります。','前段のすべてを３倍した後に２を足します。増える量は一定ではありません。','２をどの段でも足すので、その分が後でさらに３倍されます。'][index],
  'A₀=1、A₁='+paintedTrellis(1)+'、A₂='+paintedTrellis(2)+'、A₃='+paintedTrellis(3)+'。式 2×3ⁱ−1 は i=0 で１になり、３倍して２を加えると次の段の式になります。',
 ]})),
 code:trial([
  '一つの呼び出しから生成される二つの結果は同じなので、どちらか一つだけを回数に含める',
  'n=1 で１回。n>1 では今の１回に、左右それぞれ n/2 の再帰呼び出しの回数を足す',
  '最初に１回だけで、あとはどちらの呼び出しも新しい点検を始めない',
 ],1,index=>({lines:[
  ['この手順は同じ大きさの左右をそれぞれ別に点検します。大きさが等しくても実行する呼び出しは二つです。','n が２のべき乗なら、半分ずつにして必ず n=1 まで進みます。','各呼び出しはその場所を一度点検します。呼び出し全体を木として見ます。'][index],
  '呼び出し回数は T(1) = 1、T(n) = 1 + 2T(n/2)。枝の段ごとに１、２、４と倍になり、合計は 2n−1 と予想できます。表の有限例と、すべてに成り立つ理由を区別します。',
 ],plot:{caption:'点検する札の枚数と呼び出し回数',columns:['枚数','呼び出し'],rows:completeSizes.map(n=>[n,inspectTrellis(n)])}})),
 proof,
};

export function drawTrellisNumbers(report,data){
 if(!data)return;
 const header=data.columns.map(label=>'<th scope="col">'+label+'</th>').join('');
 const rows=data.rows.map(([label,value])=>'<tr><th scope="row">'+label+'</th><td>'+value+'</td></tr>').join('');
 report.insertAdjacentHTML('beforeend','<table class="quest-study-table"><caption>'+data.caption+'</caption><thead><tr>'+header+'</tr></thead><tbody>'+rows+'</tbody></table>');
}
