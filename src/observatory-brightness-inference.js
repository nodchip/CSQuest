import {normalInterval} from './normal-interval.js';

const measured=[2,2,7];
const rows=[[1,2],[2,1]];
export function inferenceLineScores(){
 return rows.map(([intercept,slope])=>{
  const residuals=measured.map((value,t)=>value-(intercept+slope*t));
  const sse=residuals.reduce((sum,value)=>sum+value**2,0);
  return {residuals,sse,relativeLikelihood:Math.exp(-sse/2)};
 });
}

export function signalLikelihood(success,total,p){
 return p**success*(1-p)**(total-success);
}

// The rounded 0.975 quantile for Student's t distribution with eight degrees of freedom.
export function unknownSpreadInterval(mean,sampleDeviation){
 const se=sampleDeviation/Math.sqrt(9),margin=2.306*se;
 return {se,margin,low:mean-margin,high:mean+margin};
}

const known=normalInterval(10,16);
const unknown=unknownSpreadInterval(10,3);
const interval=(low,high,places)=>'['+low.toFixed(places)+', '+high.toFixed(places)+']';

function trial(choices,answer,describe){
 return {choices,answer,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['試す札を一つ選びましょう。']};
  return {ok:selected[0]===answer,lines:describe(selected[0])};
 }};
}

export const inferenceTrials={
 likelihood:trial([
  '順序の尤度は p² × (1−p)⁶。６回消えたと見なす',
  '順序の尤度は p⁶ × (1−p)²。対数を使うと最大になる p は 6/8=3/4',
  '成功はどちらか一方なので、観測した順序の尤度は p + (1−p)=1',
 ],1,index=>[
  ['点灯に p、消灯に 1−p を一回ずつ対応づけます。','点灯した六回と消えた二回の確率を掛けます。','順序全体を一つの結果として比べます。各回の結果を足すと、順序の確率にはなりません。'][index],
  'p が 1/2、3/4、7/8 のとき、この順序の尤度は順に '+[0.5,0.75,0.875].map(p=>signalLikelihood(6,8,p).toFixed(5)).join('、')+' です。',
  '対数尤度の傾きは 6/p − 2/(1−p)。零にすると p=6/8 です。端の p=0 と p=1 では、点灯と消灯が両方ある記録の尤度は０です。',
 ]),
 boundary:trial([
  '点灯が０回なら尤度は (1−p)⁸。p=0 で最大になる',
  '点灯か消灯の二通りなので、点灯が０回でも p=1/2 で最大になる',
  '観測が８件あるので、点灯が０回でも p=1 で最大になる',
 ],0,index=>[
  ['尤度を最大にする候補が、範囲の端に来ることもあります。','点灯の割合は決めていないので、二通りあっても確率は半々とは限りません。','p=1 なら、全て消灯になる尤度は０です。'][index],
  '全て消灯した順序で、p=0 の尤度は '+signalLikelihood(0,8,0)+'、p=1/2 の尤度は '+signalLikelihood(0,8,0.5).toFixed(5)+'、p=1 の尤度は '+signalLikelihood(0,8,1)+' です。',
  'この標本の最尤推定値は０です。８回の測定で、今後も絶対に点灯しないことが証明されたわけではありません。',
 ]),
 gaussian:trial([
  '各測定の残差を足し、その合計が小さい直線を選ぶ',
  '各測定の残差の絶対値を足す。分散１の正規誤差の対数尤度を最大にできる',
  '残差の二乗を足す。対数尤度は定数からこの二乗和の半分を引いた値になる',
 ],2,index=>{
  const [a,b]=inferenceLineScores();
  return [
   '直線Ａの残差は '+a.residuals.join('、')+'、直線Ｂの残差は '+b.residuals.join('、')+'。そのまま足した値はどちらも２です。',
   ['正負の残差は足すと打ち消し合うことがあります。','今回の正規密度の指数に入るのは残差の二乗です。','独立で同じ分散１の正規誤差では、密度の積の対数を取ると、定数から残差の二乗和の半分を引いた値になります。'][index],
   '残差二乗和はＡが '+a.sse+'、Ｂが '+b.sse+'。定数分を除いた尤度はＡが約 '+a.relativeLikelihood.toFixed(5)+'、Ｂが約 '+b.relativeLikelihood.toFixed(5)+' なので、この二候補ではＡがよく合います。',
  ];
 }),
 known:trial([
  '標準誤差は 2 ÷ √16 = 0.5。誤差幅は 1.96 × 0.5 = 0.98。区間は [9.02, 10.98]',
  '標準偏差２に 1.96 を掛ける。区間は [6.08, 13.92]',
  '標準誤差は 2/16 = 0.125。区間は [9.755, 10.245]',
 ],0,index=>[
  '平均を中心に使う幅は、選んだ計算では '+['0.98','3.92','0.245'][index]+' です。',
  '標本平均の標準誤差は２を標本の件数の平方根４で割り、0.5。正規分布の係数 1.96 を掛けると '+known.margin+'、区間は '+interval(known.low,known.high,2)+' です。',
 ]),
 unknown:trial([
  '標本標準偏差３を母標準偏差と同じように扱い、係数 1.96 で [8.04, 11.96]',
  '標準誤差は 3 ÷ √9 = 1。自由度８の t 分布で係数 2.306 を使い [7.694, 12.306]',
  '標本は９件なので係数２を標準偏差３に掛けて [4, 16]',
 ],1,index=>[
  '選んだ幅は '+['1.96','2.306','6'][index]+' です。',
  '母標準偏差が分からず標本から求める場合、この独立な正規模型では自由度は９−１＝８。標本標準偏差３から標準誤差 '+unknown.se+' を求め、区間を '+interval(unknown.low,unknown.high,3)+' とします。',
 ]),
 meaning:trial([
  '計算したこの一つの区間に、固定された母平均が95％の確率で入る',
  '次に測る一つの明るさが、この区間に95％の確率で入る',
  '同じ条件で標本を取り直して区間を作ると、その区間が母平均を含む割合が長い目で約95％になる',
 ],2,index=>[
  ['頻度主義の手順では、標本を取り直すと区間が変わります。固定した母平均が、計算後に動くわけではありません。','区間の対象は母平均です。新しく一回測った値の範囲を求める目的とは異なります。','95％は繰り返し区間を作る手順の被覆率を表します。'][index],
  'この手順は、同じ正規分布から独立に標本を取ると仮定しています。一度測った値を何度も写して標本数を増やしても、独立な測定を増やしたことにはなりません。',
 ]),
};
