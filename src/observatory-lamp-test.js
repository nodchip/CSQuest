import {multipleResult} from './many-tests.js';

const alpha=0.05;
const percent=value=>(100*value).toFixed(2)+'％';

export function lampBinomialMass(n,p){
 let coefficient=1;
 return Array.from({length:n+1},(_,k)=>{
  const mass=coefficient*p**k*(1-p)**(n-k);
  coefficient=coefficient*(n-k)/(k+1);
  return mass;
 });
}

function sumOutcomes(masses,include){
 return masses.reduce((sum,mass,k)=>include(k)?sum+mass:sum,0);
}

function twoSidedTail(nullMass,observed){
 const n=nullMass.length-1,distance=Math.abs(2*observed-n);
 return sumOutcomes(nullMass,k=>Math.abs(2*k-n)>=distance);
}

export function lampTwoSidedP(n,observed){
 return twoSidedTail(lampBinomialMass(n,0.5),observed);
}

export function lampStudy(n,p){
 const nullMass=lampBinomialMass(n,0.5);
 const rejected=nullMass.map((_,k)=>twoSidedTail(nullMass,k)<=alpha);
 return {
  n,
  rejected:rejected.flatMap((reject,k)=>reject?[k]:[]),
  size:sumOutcomes(nullMass,k=>rejected[k]),
  power:sumOutcomes(lampBinomialMass(n,p),k=>rejected[k]),
 };
}

const ten=lampStudy(10,0.75),twenty=lampStudy(20,0.75);
const single=multipleResult(5,'single'),adjusted=multipleResult(5,'bonferroni');
const experiments=[ten,twenty];

function trial(choices,answer,describe){
 return {choices,answer,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['試す札を一つ選びましょう。']};
  return {ok:selected[0]===answer,...describe(selected[0])};
 }};
}

export const lampTestTrials={
 plan:trial([
  '温め直しや記録の取り直しを続け、最初に５％の基準を下回ったところで止める',
  '点灯しやすくも、しにくくもなる違いを調べる。回数と両側の基準５％を先に決める',
  '点灯の記録を見てから、観測した方向だけを検定する',
 ],1,index=>({lines:[
  ['途中で繰り返し判定すると、予定回数だけ試すときの誤検出率は適用できません。','増える方向と減る方向の両方を見る両側検定です。記録を測る前にルールを決めます。','観測した側だけ後から選ぶと、予定した片側検定の誤検出率より大きくなりえます。'][index],
  '帰無仮説は「一回ごとの点灯の確率 p は 1/2」、対立仮説は「p は 1/2 と異なる」。同じ条件で互いに独立に10回試し、点灯した回数 K を使います。',
 ]})),
 tails:trial([
  '８回以上だけを足す。観測したのは点灯が多い方向だから',
  'ちょうど８回の確率だけを使う',
  '２回以下または８回以上を足し、５％より大きいので帰無仮説を棄却しない',
 ],2,index=>({lines:[
  ['両側を調べる計画です。５回から同じだけ離れた「２回以下」も含めます。','観測値と同じか、それ以上に５回から離れる結果を集めます。','５回との差が３以上になる結果を両側から集めます。'][index],
  'p = 1/2 なら10回の点灯と消灯の並びは全て同じ確率です。８回点灯の並びは45通り、９回は10通り、10回は１通り。反対側も同数なので、p 値は 112/1024、約 '+percent(lampTwoSidedP(10,8))+' です。',
 ]})),
 check:trial([
  '点灯９回なら p 値が５％以下なので棄却する。点灯８回で棄却しない結果だけでは p = 1/2 と確定できない',
  '点灯９回の p 値は、帰無仮説が正しい確率を表す',
  '点灯８回で棄却しないなら、点灯する確率が半分だと証明できる',
 ],0,index=>({lines:[
  ['帰無仮説を仮定して端の確率を計算し、予定した基準と比較します。','p 値を求めるときは、帰無仮説が正しい場合の試行結果を考えます。','違いがあっても、10回の観測で違いに気づけない可能性が残ります。'][index],
  '９回点灯の両側 p 値は 22/1024、約 '+percent(lampTwoSidedP(10,9))+'。10回の検定で棄却するのは、点灯１回以下か９回以上のときです。帰無仮説のもとでその範囲に入る確率は約 '+percent(ten.size)+' です。',
 ]})),
 power:trial([
  'どちらも基準は５％なので、違いを検出する確率も５％',
  '20回にすると、この条件では点灯確率が 3/4 のときに違いを見つけやすくなる。先に各回数の棄却範囲を決めて比較する',
  '20回にしても、10回のときと同じく点灯９回以上ならいつでも棄却する',
 ],1,index=>({lines:[
  ['５％は帰無仮説が正しいときの誤検出の上限。検出力は別の p のもとで計算します。','20回の棄却範囲は点灯５回以下か15回以上です。この範囲に入る確率を p = 3/4 で足します。','半分からどれくらい遠ければ棄却するかは、試す回数で変わります。'][index],
  '点灯回数 k の確率は、点灯する k 回を選ぶ組合せの数に、p の k 乗と (1−p) の (n−k) 乗を掛けて求めます。棄却する回数の確率を p = 1/2 で足した値が第１種の誤り、p = 3/4 で足した値がこの条件の検出力です。',
  'p = 3/4 なのに棄却しない確率が第２種の誤り。検出力は10回で '+percent(ten.power)+'、20回で '+percent(twenty.power)+' です。',
 ],plot:experiments})),
 many:trial([
  '五つをそれぞれ５％で検定すれば、どれか一つでも誤って棄却する確率は５％',
  'どれか一つをまず５％で検定し、結果が出たら残りを追加しても最初の基準でよい',
  '五つの検定を先に決めて各１％を基準とする。誤検出が一つ以上起きる確率を５％以下に抑える',
 ],2,index=>({lines:[
  ['一つずつの誤りの確率と、どれかで誤る確率を区別します。','判定する組を結果に応じて追加すると、最初に決めた一件分の誤検出率では評価できません。','１％を五つの検定に配ると、確率の和で全体を５％以下に抑えられます。独立性はこの上限の条件に含まれません。'][index],
  'ここでは別の模型として、全ての帰無仮説が正しく、五つの p 値が独立に０から１に一様に出る場合を考えます。各５％ならどれかで誤る確率は 1 − 0.95⁵ で約 '+percent(single.fwer)+'。各１％なら約 '+percent(adjusted.fwer)+' です。この分け方を Bonferroni 補正と呼びます。',
 ]})),
};

export function drawLampTestComparison(report,rows){
 if(!rows)return;
 const contents=rows.map(row=>'<tr><th scope="row">'+row.n+'回</th><td>'+percent(row.size)+'</td><td>'+percent(row.power)+'</td></tr>').join('');
 report.insertAdjacentHTML('beforeend','<table class="quest-study-table"><caption>同じ基準で観測回数を変える</caption><thead><tr><th scope="col">回数</th><th scope="col">誤検出</th><th scope="col">検出力</th></tr></thead><tbody>'+contents+'</tbody></table>');
}
