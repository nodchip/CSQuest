import {birthdayProbability} from './birthday-collision.js';
import {cutCrossing,cutDistribution,cutEdges} from './random-cut.js';

const distribution=cutDistribution();
const assignments=distribution.reduce((sum,count)=>sum+count,0);
const prob=n=>n+'/'+assignments;
const edgeMean=distribution.reduce((sum,count,edges)=>sum+count*edges,0)/assignments;
const percent=value=>(100*value).toFixed(2)+'％';

export function bridgeRetryProbability(tries){
 const success=distribution[3]/assignments;
 return 1-(1-success)**tries;
}

function trial(choices,answer,describe){
 return {choices,answer,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['試す札を一つ選びましょう。']};
  return {ok:selected[0]===answer,lines:describe(selected[0])};
 }};
}

export const forecastToolTrials={
 prediction:trial([
  '記録から６対４の割合を出すのも、次の知らせを予測するのも、確率を知って記録を作る作業',
  '記録で６回出た言葉は、次も必ず出る。確率を付ける必要はない',
  '記録から割合を推定するのは統計。その割合を模型の確率として次の言葉を予測するのは確率の応用',
 ],2,index=>[
  ['手元の記録からまだ分からない割合を推定する手順と、その割合を使って次を予測する手順があります。','過去10件のうち６件なら、次の知らせで必ずその言葉が出るわけではありません。','同じ書き方が今後も続くという仮定で、６件と４件に 6/10 と 4/10 の確率を割り当てて候補を出せます。'][index],
  '統計では観測した記録から割合や模型を推定します。確率では、定めた模型から、まだ起きていない結果がどのくらいありそうか計算します。',
  'この予測は直前の一語を使います。書き手や季節が変わると、同じ割合で続くとは限りません。',
 ]),
 collision:trial([
  'すべて異なる確率 (8/8)×(7/8)×(6/8) を１から引く',
  'すべて同じ箱に入る確率 (1/8)×(1/8) だけを数える',
  '特定の一つの箱に少なくとも一冊が入る確率を求める',
 ],0,index=>{
  const {collision,target}=birthdayProbability(3);
  return [
   ['３冊すべてが別なら、使える箱は８個、７個、６個と減ります。','二冊だけが同じ箱に入る場合もあります。三冊全部が同じになる 1/64 だけでは足りません。','特定の箱に一冊でも入ればよい場合の確率は '+percent(target)+'。二冊が同じ箱に入ることとは違います。'][index],
   '二冊以上が同じ箱に入る確率は 1 − (8×7×6)/(8³)=11/32、つまり '+percent(collision)+' です。',
  ];
 }),
 model:trial([
  '八つの箱があるので、どんな振り分け方でも全部の箱が均等に使われる',
  '名前の異なる記録を八つの箱に分ける模型で、どの箱も同じ割合になる仮定を確かめる。偏りがある装置の結果は分けて考える',
  '箱１だけに入る仕掛けでも、記録を増やせば八つの箱が同じ割合で使われる',
 ],1,index=>[
  ['箱の数だけでは、どの箱に入るかは決まりません。','一様な模型から確率を計算し、実際の記録がその模型の想定に合うか調べます。','箱１だけを使う仕掛けは、記録を増やしても箱１だけを使います。'][index],
  'すべて箱１へ入れる装置なら、二冊以上を振り分けるだけで必ず箱が重なります。一様で独立な模型の 11/32 は、その装置に予測として当てはめられません。',
 ]),
 assignment:trial([
  'A、B、C、D をすべて赤にする',
  'A だけを青にし、B、C、D を赤にする',
  'C だけを青にし、A、B、D を赤にする',
 ],2,index=>{
  const across=cutCrossing([0,1,4][index]);
  return [
   '選んだ配置で色が異なる橋は '+across.length+' 本。'+(across.length?across.map(edge=>edge.join('–')).join('、')+' です。':'すべて同じ色の塔を結びます。'),
   '札で配置を決めても、異なる色になる橋は選んだ配置から確認できます。C だけを青にすると、C につながる３本を確認できます。',
  ];
 }),
 expectation:trial([
  '平均は２本。各橋で両端が異なる４通り中２通りを数え、４本分を足す',
  '平均は３本。一回の試行で３本にできるので、すべての配置でも３本',
  '各橋の両端の色が独立なら、すべての橋が同時に異なる確率も 1/2',
 ],0,index=>[
  '16通りでは、０本が '+prob(distribution[0])+'、１本が '+prob(distribution[1])+'、２本が '+prob(distribution[2])+'、３本が '+prob(distribution[3])+'、４本が '+prob(distribution[4])+' です。',
  '一本ごとに、色が異なれば１、同じなら０とすると期待値は 1/2。平均は '+cutEdges.length+'×(1/2)='+edgeMean+' 本。橋どうしが同じ塔を使っていても、期待値は足せます。',
  ['期待値は多数の試行の平均です。','３本はこの地図で実現できる最多の本数です。','一本が条件を満たす確率と、すべての橋が条件を満たす確率は別です。'][index],
 ]),
 retry:trial([
  '一回の成功は 3/8。三回で一度以上なら必ず成功する',
  '一回の成功は 3/8。三回とも失敗する確率 (5/8)³ を１から引く',
  '一回の成功は 3/8。三回とも成功する確率 (3/8)³ を求める',
 ],1,index=>[
  '一回で３本に達する配置は '+distribution[3]+' 通りです。試すたびに独立な札で選び直し、達した配置を確認して残します。',
  ['三回続けて条件を外れることはあります。','少なくとも一回の成功は、すべて失敗する場合を取り除いて求めます。','一回だけ成功しても条件を満たすため、三回とも成功する割合より大きくなります。'][index],
  '三回で一度以上３本に達する確率は 1 − (5/8)³ = 387/512、つまり '+percent(bridgeRetryProbability(3))+' です。',
 ]),
};
