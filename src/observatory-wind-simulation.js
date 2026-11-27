import {observationRandom} from './observation-random.js';
import {vfVector} from './vector-field-map.js';

export function windIntegralTrace(n){
 const step=1/n,values=[0];
 for(let k=0;k<n;k++)values.push(values[k]+step*(k*step)**2);
 return values;
}

export function coolingTrace(n){
 const values=[1],factor=1-3/n;
 for(let k=0;k<n;k++)values.push(factor*values[k]);
 return values;
}

export function windRotationTrace(n){
 const step=1/n,points=[{x:1,y:0}];
 for(let k=0;k<n;k++){
  const point=points[k],velocity=vfVector('rotation',point.x,point.y);
  points.push({x:point.x+step*velocity.x,y:point.y+step*velocity.y});
 }
 return points;
}

export function monteCarloWind(seed,count){
 const random=observationRandom(seed);
 let total=0;
 for(let k=0;k<count;k++)total+=random()**2;
 return total/count;
}

const fmt=value=>Number(value.toFixed(6));
const orbitTwo=windRotationTrace(2).at(-1);
const orbitFour=windRotationTrace(4).at(-1);
const radius=point=>Math.hypot(point.x,point.y);
const monteGraph=[4,16,64].map(n=>[n,fmt(monteCarloWind(7048,n)),fmt(monteCarloWind(1049,n))]);

function trial(choices,answer,describe){
 return {choices,answer,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['試す札を一つ選びましょう。']};
  return {ok:selected[0]===answer,...describe(selected[0])};
 }};
}

export const windSimulationTrials={
 initial:trial([
  '変化率が分かれば、最初の明るさがいくつでも、明るさは同じ道筋をたどる',
  '変化率と初めの値を指定する。短い時間の間は現在の変化率で進むと見なして、次の値を求める',
  'オイラー法では一歩後の正確な値を知らないと、次の値を計算できない',
 ],1,index=>({lines:[
  ['例えば明るさ０から始める灯りと、明るさ１から始める灯りでは、その後の値も異なります。','初期値を決め、現在の時刻と明るさから変化率を求めます。','前進オイラー法では、次の時刻の値を現在の値から近似します。'][index],
  '常微分方程式は、時刻のような一つの独立変数について、関数とその導関数の関係を表します。y′=F(t,y)、y(0)=y₀ なら、一歩は y の現在値に h×F(t,y) を足し、時刻を h 進めます。',
 ]})),
 quadrature:trial([
  'y′=t²、y(0)=0 とし、左端の t を毎回使い h×t² を足す。これは左端の長方形を足す手順に等しい',
  'y′=t² でも、最後の時刻１での値だけを一度足せば、厳密な積分になる',
  '前進オイラー法で積分を近似するときは、右端の評価だけを使う',
 ],0,index=>({lines:[
  ['今の時刻での変化率を短い幅に掛けて足すと、区間の左端を使った面積になります。','時刻によって増え方が異なるため、区間の最後の値だけでは全体を表せません。','前進オイラー法は、各区間の始めの値を使います。'][index],
  '時刻１まで４分割すると '+windIntegralTrace(4).at(-1)+'、８分割で '+windIntegralTrace(8).at(-1)+'。厳密な積分は 1/3 です。増える関数 t² なので、この左端の近似は真の値を下から近づきます。',
 ],plot:{caption:'時刻１までの積み上げ',columns:['分割','近似'],rows:[2,4,8].map(n=>[n,fmt(windIntegralTrace(n).at(-1))])}})),
 cooling:trial([
  '冷える灯りでもどんな刻みでも安定し、明るさは常に正になる',
  '一歩で負の値が出たから、厳密な解も最初の１秒で負になる',
  '一歩の倍率は 1−3h。h=1 では倍率−２で不安定、h=1/2 では符号が交互でも大きさが減る',
 ],2,index=>({lines:[
  ['選んだ刻みによっては正負を行き来し、明るさの大きさがかえって増えます。','厳密な解は e の −3t 乗で正のままです。負の値は近似で生じています。','倍率の絶対値が１より大きければ、符号が交互でも大きさは増え続けます。'][index],
  'y′=−3y、y(0)=1。時刻１の厳密値は約 '+fmt(Math.exp(-3))+'。h=1 なら '+coolingTrace(1).at(-1)+'、h=1/2 なら '+coolingTrace(2).at(-1)+'、h=1/4 なら '+fmt(coolingTrace(4).at(-1))+' になります。安定性と厳密値への近さは別に確かめます。',
 ]})),
 rotation:trial([
  '先に x を更新し、その新しい x を同じ一歩の y の更新に使う',
  'x′=−y、y′=x の両方を一歩の始めの座標から求める。幅 1/2 の二歩で (0.75,1)',
  '座標を一つずつ独立に求め、どちらにも現在の y だけを使う',
 ],1,index=>({lines:[
  ['前進オイラー法では、同じ一歩に使う二つの変化率を同じ時刻の位置で評価します。','一歩目の位置は (1,0.5)。二歩目も、その位置から二つの変化率を同時に求めます。','回転の模型では x の変化率は y に、y の変化率は x に依存します。'][index],
  '厳密な位置は (cos t, sin t) で中心からの距離は１。t=1 の近似は２分割で ('+orbitTwo.x+', '+orbitTwo.y+')、距離 '+radius(orbitTwo)+'。４分割では距離 '+fmt(radius(orbitFour))+' まで近づきます。',
  'この計算では一歩ごとに元の位置と直角の方向へ直進するので、有限の一歩で円の外に出ます。',
 ]})),
 sampling:trial([
  '０から１から一様に座標を選び、その座標での t² の値を平均する。この区間の幅は１なので、その平均が積分の近似',
  '得た座標の二乗を足したままにする。何回測ったかにかかわらず、合計を積分とする',
  't² の大きい座標だけを選び、重みを変えずに平均する',
 ],0,index=>({lines:[
  ['一様な座標 U のとき、U² の期待値は０から１での t² の積分に等しくなります。','標本数で割って平均にすると、回数が変わっても同じ積分を目標にできます。','大きい値が出そうな場所だけ選ぶと、ほかの場所が表されません。'][index],
  'モンテカルロ積分では無作為な点で関数を評価し、平均に区間の幅を掛けます。ここでは再現できる２組の疑似乱数を使います。目標の厳密な値は 1/3 です。',
 ],plot:{caption:'疑似乱数で見積もった積分',columns:['回数','組１','組２'],rows:monteGraph}})),
 uncertainty:trial([
  '同じ標本を四回写せば、独立に標本数を四倍にした場合と同じ',
  '標本数が四倍になれば、次に試す一回が前より厳密な値に近いと保証できる',
  '独立に標本数を四倍にすると、平均の標準偏差は半分になる。一回の結果が必ず近づくとは言えない',
 ],2,index=>({lines:[
  ['写した標本と元の標本は同じで、平均も変わりません。独立に選ぶ場合の計算は使えません。','平均としてのばらつきは減りますが、偶然に最初の標本が厳密値に近いこともあります。','一つの値の分散を n で割ると、独立な n 点の平均の分散になります。'][index],
  '一様な U で、U² の平均は 1/3、U⁴ の平均は 1/5。したがって U² の分散は 1/5 − (1/3)² = 4/45。独立な n 点の平均の標準偏差は √(4/(45n)) なので、たとえば16点から64点に増やすと半分です。',
 ]})),
};

export function drawWindSimulationTable(report,data){
 if(!data)return;
 const headers=data.columns.map(text=>'<th scope="col">'+text+'</th>').join('');
 const contents=data.rows.map(([label,...values])=>'<tr><th scope="row">'+label+'</th>'+values.map(value=>'<td>'+value+'</td>').join('')+'</tr>').join('');
 report.insertAdjacentHTML('beforeend','<table class="quest-study-table"><caption>'+data.caption+'</caption><thead><tr>'+headers+'</tr></thead><tbody>'+contents+'</tbody></table>');
}
