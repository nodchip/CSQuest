import {discreteCases,discreteMass} from './discrete-distributions.js';
import {variableCases,variableStats} from './random-variables.js';

const uniform=[[1,'1/4'],[2,'1/4'],[3,'1/4'],[4,'1/4']];
const binary=[[0,'3/4'],[1,'1/4']];
const batch=discreteMass('batch').values.slice(0,5).map((p,k)=>[k,16*p+'/16']);
const wait=discreteMass('wait').values.slice(1,5).map((p,k)=>[k+1,'1/'+1/p]).concat([['5以上','1/16']]);
const stats=kind=>variableStats(variableCases[kind].x,variableCases[kind].y);

function trial(choices,answer,describe){
 return {choices,answer,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['試す札を一つ選びましょう。']};
  return {ok:selected[0]===answer,...describe(selected[0])};
 }};
}

export const countTrials={
 uniform:trial([
  '離散一様分布。出る番号1、2、3、4はどれも 1/4',
  '二項分布。番号は投入した札のうち何枚が成功したか表す',
  '幾何分布。番号は最初の成功が出るまでにかかった回数',
 ],0,index=>({
  lines:[
   ['当たりの試行を繰り返す仕掛けはなく、四つの番号を同じ確率で選びます。','成功の回数は数えていません。いずれの番号も一度の抽選で出ます。','最初の成功を待つ仕掛けではありません。番号4までに限られます。'][index],
   '各番号に確率 1/4 を割り当てます。離散一様分布には、出る値それぞれに同じ確率が割り当てられます。',
  ],
  plot:{caption:'四つの番号の抽選',rows:uniform},
 })),
 bernoulli:trial([
  '離散一様分布。0と1が出る確率は同じ',
  'ベルヌーイ分布。1の確率は 1/4、0の確率は 3/4',
  '幾何分布。1の確率は 3/4、以後は回数が増えるたびに小さくなる',
 ],1,index=>({
  lines:[
   'この灯りを一回試すと、点灯を1、消灯を0として、表の二つの値になります。',
   ['二つの値があっても同じ確率とは限りません。','成功を1、失敗を0と数える一回の分布がベルヌーイ分布です。','この仕掛けでは最初の点灯までにかかった回数を数えません。'][index],
  ],
  plot:{caption:'点灯するか一回試す',rows:binary},
 })),
 binomial:trial([
  '二項分布。ちょうど2回の点灯は 2/16',
  '離散一様分布。0回から4回まで、どの回数も 1/5',
  '二項分布。4回のうち点灯する2回の位置の選び方が6つあるので 6/16',
 ],2,index=>({
  lines:[
   '選んだ例ではちょうど2回の確率は '+['2/16','1/5','6/16'][index]+'。実際には16通りの同じ確率の並びのうち、点灯する位置が二つのものが6通りです。',
   '独立に同じ確率で4回試し、成功した回数を数えるので二項分布です。',
  ],
  plot:{caption:'四回のうち点灯する回数',rows:batch},
 })),
 geometric:trial([
  '幾何分布。2回目が最初なら、失敗して次に成功するので (1/2)×(1/2)=1/4',
  '二項分布。2回のうち一回だけ点灯すればよいので 1/2',
  '離散一様分布。1回目と2回目に初点灯する確率は等しい',
 ],0,index=>({
  lines:[
   ['2回目が初めてなら、消灯して点灯する順です。','点灯して消灯する順では、最初に点灯したのは1回目です。','1回目に点灯する確率は 1/2、2回目に初点灯する確率は 1/4 です。'][index],
   '独立で成功確率が同じ試行を、最初の成功が出るまで繰り返した回数は幾何分布です。成功した回も数えます。5回目以降に初点灯する確率 1/16 は、初めの4回がすべて消灯する確率です。',
   '4回の点灯回数の平均は '+discreteCases.batch.mean+'、初めて点灯するまでの試行回数の平均も '+discreteCases.wait.mean+' ですが、取りうる値と各確率は異なります。',
  ],
  plot:{caption:'初点灯した回の確率',rows:wait},
 })),
 independent:trial([
  'X と Y の平均が同じなら、それだけで独立と言える',
  '一枚目と二枚目は独立で、四つの値の組ごとに同時確率 1/4 が周辺確率の積 (1/2)(1/2) と等しい',
  'X と Y はどちらも灯りの数なので、同じ値になったときは独立でない',
 ],1,index=>{
  const sample=stats('independent');
  return {lines:[
   ['平均の一致だけでは独立かどうか分かりません。','四つの組の同時確率はどれも 1/4 です。','独立な場合にも、一致する値の組はあります。'][index],
   '0になる確率も1になる確率も、それぞれ 1/2。すべての値の組で同時確率と周辺確率の積が一致します。',
  ],plot:{caption:'別々の試行から作る X、Y',joint:sample.rows}};
 }),
 dependent:trial([
  '共分散が0なので独立。個々の組を調べる必要はない',
  'X=0 と Y=1 の同時確率は、周辺確率を掛けて 1/4',
  '独立ではない。X=0 なら札の面が異なるので Y=0。X=0 と Y=1 の組の確率は0',
 ],2,index=>{
  const sample=stats('covariance');
  return {lines:[
   '共分散は '+sample.cov16/16+'。X=0、Y=1 の同時確率は0、二つの周辺確率の積は 1/4 です。',
   ['共分散が零でも、同時確率と周辺確率の積が異なる組があります。','周辺確率の積を同時確率にできるのは、独立な場合です。','独立ならすべての組で積が一致するので、この一組だけで独立ではないと分かります。'][index],
  ],plot:{caption:'同じ二枚から作る X、Y',joint:sample.rows}};
 }),
};

export function drawCountDistribution(report,plot){
 if(!plot)return;
 const headings=plot.joint?['X','Y=0','Y=1']:['値','確率'];
 const rows=plot.joint?plot.joint.map(({value,counts})=>[value,...counts.map(n=>n+'/4')]):plot.rows;
 report.insertAdjacentHTML('beforeend','<table class="quest-study-table"><caption>'+plot.caption+'</caption><thead><tr>'+headings.map(label=>'<th scope="col">'+label+'</th>').join('')+'</tr></thead><tbody>'+rows.map(([label,...values])=>'<tr><th scope="row">'+label+'</th>'+values.map(value=>'<td>'+value+'</td>').join('')+'</tr>').join('')+'</tbody></table>');
}
