export function gardenPermutations(n,k){
 let ways=1;
 for(let i=0;i<k;i++)ways*=n-i;
 return ways;
}

export function gardenCombinations(n,k){
 return gardenPermutations(n,k)/gardenPermutations(k,k);
}

export function gardenProgression(start,step,count,geometric){
 return Array.from({length:count},(_,i)=>geometric?start*step**i:start+step*i);
}

const parade=gardenPermutations(5,2),team=gardenCombinations(5,2);
const circle=gardenPermutations(4,4),neighbours=2*gardenPermutations(3,3);
const fullHouse=13*gardenCombinations(4,3)*12*gardenCombinations(4,2);
const arithmetic=gardenProgression(2,3,10,false),geometric=gardenProgression(1,3,5,true);
const total=values=>values.reduce((sum,value)=>sum+value,0);
const badgeIds=[3,7,11,19,23,30];
const proofCards=[
 '全部でも４つの棚に３個ずつまでなので、荷物は多くても12個',
 'どの棚にも４個以上はないと仮定する。一つの棚は３個以下',
 '四つの棚に荷物を入れれば、どの棚にも必ず４個入る',
 '実際は13個なので矛盾する。少なくとも一つの棚には４個以上ある',
];
const pigeonOrder=[1,0,3];

function trial(choices,answer,describe){
 return {choices,answer,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['試す札を一つ選びましょう。']};
  return {ok:selected[0]===answer,...describe(selected[0])};
 }};
}

const pigeonhole={choices:proofCards,answer:pigeonOrder,run(selected){
 const ok=selected.length===pigeonOrder.length&&pigeonOrder.every((card,index)=>selected[index]===card);
 return {ok,lines:ok?pigeonOrder.map(index=>proofCards[index]):['どの棚も３個以下だと仮定すると何個入るかを先に考え、実際の13個と比べます。']};
}};

export const gardenFeastTrials={
 rules:trial([
  '色を３種類、長さを２種類から選ぶ６種類と、別の４種類を足す。来客は二つの組の重複を引き、14+10−6=18 人',
  '色と長さは３と２を足すだけ。来客は両方に来る６人も二度数える',
  '来客は14人と10人を掛けた140人。色と長さの選択では、全ての数を足して９種類',
 ],0,index=>({lines:[
  ['二つの条件を同時に選ぶときは積、重ならない種類を合わせるときは和、重なりがある来客には包除を使います。','色ごとに長さを２種類から選べます。両方の組に入る来客は一度だけ数えます。','二種類の来客の組を作る問いではありません。一人ずつ、どちらかの組にいるか確かめます。'][index],
  '飾りは 3×2+4=10 種類。来客は14人と10人から重複６人を一度引き、18人です。',
 ]})),
 sums:trial([
  '等差も等比も最初と最後をそのまま足す。31枚と82枚',
  '毎回足す数はどちらも３なので、合計は155枚と155枚',
  '等差は 2,5,…,29 の10項で155枚。等比は 1,3,9,27,81 の５項で121枚',
 ],2,index=>({lines:[
  ['最初と最後を足したのは２項分です。等差はその組をいくつ作れるか調べます。','等差では３を足しますが、等比では３を掛けます。同じ数字でも増え方は違います。','等差は左右から組にし、等比は元の和と３倍した和の差で内側を消します。'][index],
  '等差は (2+29)×10/2 = '+total(arithmetic)+'。等比の和 S を３倍し元の S を引くと 2S = 3⁵−1。この和は '+total(geometric)+' です。',
 ]})),
 roles:trial([
  '前と後ろを入れ替えても同じなので、両方の方法で10通り',
  '５人から前と後ろを別々に選ぶと 5×4=20 通り。同じ役の二人組なら順を区別しないので 20/2=10 組',
  '役に合わせても前と後ろは同じ人でよく、５の二乗で25通りになる',
 ],1,index=>({lines:[
  ['前役と後ろ役を入れ替えると役割が変わります。同じ役の二人組でだけ、入れ替えを同一と見なします。','役を区別する順列と、選んだ人だけを区別する組合せを比べます。','一人を前に決めたら、後ろには残る４人から選びます。'][index],
  '順列は '+parade+' 通り、組合せは '+team+' 組。一般に n 人から k 人を重複なく順番に選んだ数を、同じ k 人の並び替えの数 k! で割ると、順を区別しない組の数になります。',
 ]})),
 ring:trial([
  'ナギを基準に固定すると回転による重複をなくせる。ノノは左右二席、残り三人は 3! 通りで、全部で12通り',
  '座る場所を固定せず、五人を一列に並べる 5! をそのまま数える',
  '円卓では逆向きもいつも同じ位置になるので、ノノが隣のとき必ず６通りになる',
 ],0,index=>({lines:[
  ['ナギから時計回りに見た並びを使うと、円卓全体を回しただけの配置を一つにできます。','全員が同じ向きに一席ずつ移っただけなら、誰が誰の隣かは変わりません。','この問題では右と左を区別するので、反対回りの並びは別に数えます。'][index],
  '隣の条件が無ければナギ以外の４人で 4! = '+circle+' 通り。ノノが隣なら左右の２席と残りの３人で 2×3! = '+neighbours+' 通りです。',
 ]})),
 hands:trial([
  '３枚の印と２枚の印に同じ数字を使ってよいので、数字の選択はどちらも13通り',
  '選んだ５枚の並ぶ順も、手札の種類として数える',
  '三枚組の数字13通りと紋章の選び方４通り、二枚組の数字12通りと紋章の選び方６通りを掛ける',
 ],2,index=>({lines:[
  ['二枚組と三枚組では数字を変えます。同じ数字なら３枚と２枚の別々の組ができません。','手札は並べ替えても同じ５枚です。四つの紋章から必要な枚数を組合せで選びます。','３枚組と２枚組はどちらかが分かるので、数字の選び方は13×12です。'][index],
  '13種類の数字それぞれに四つの紋章がある札で、フルハウスは 13×4×12×6 = '+fullHouse+' 通り。一般には 13×C(4,3)×12×C(4,2) と書けます。',
 ]})),
 pigeonhole,
 residues:trial([
  '６枚から１枚ずつ取って比べても、番号が同じ札はないので余りも重ならない',
  '５で割った余りは０から４まで。６枚を余りで分けると同じ余りが二つあり、その番号の差は５の倍数',
  '余りの合計が５の倍数になったときだけ、差が５の倍数の組がある',
 ],1,index=>({lines:[
  ['番号が異なっても、５で割った余りが同じになることがあります。','５種類の余りを入れ物とする鳩の巣原理です。','差を知りたいので、二つの番号を同じ余りで書き、その余りが引き算で消えることを使います。'][index],
  'a=5q+r、b=5p+r なら a−b=5(q−p)。模型の札で３と23はともに余り３、差は20です。具体例の表に加え、どの６枚でも余りの種類が５つだという事実で説明できます。',
 ],plot:badgeIds.map(id=>[id,id%5])})),
};

export function drawGardenRemainders(report,rows){
 if(!rows)return;
 const contents=rows.map(([number,remainder])=>'<tr><th scope="row">'+number+'</th><td>'+remainder+'</td></tr>').join('');
 report.insertAdjacentHTML('beforeend','<table class="quest-study-table"><caption>札を５で割った余り</caption><thead><tr><th scope="col">番号</th><th scope="col">余り</th></tr></thead><tbody>'+contents+'</tbody></table>');
}
