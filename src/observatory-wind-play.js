import {coolingTrace,monteCarloWind,windIntegralTrace,windRotationTrace} from './observatory-wind-simulation.js';
import {pathPlot} from './observatory-orbit-lights.js';
import {drawQuestChart} from './quest-chart.js';
import {changingConditions,measurement} from './workshop-measurements.js';

const display=value=>Number(value.toFixed(4));
const series=values=>values.map(display).join(' → ');
const strokes=['steps','１刻の区切り',{'1':'一つ','2':'二つ','4':'四つ','8':'八つ'}];
const estimate=measurement('灯りを半刻ずつ冷まします。一つには最初に灯り油を１、もう一つには２入れました。二つの初めの量を替えて、記録のたどる道を比べよう。光の数が負になったら、刻み方による計算のずれです。',
 [['start','最初の明るさ',{'1':'１','2':'２'}]],
 ({start})=>[['半刻ごとの計算',series(coolingTrace(2).map(value=>value*Number(start)))],['一刻後の実際の明るさ',display(Number(start)*Math.exp(-3))]],
 [{start:'1'},{start:'2'}]);
const accumulation=measurement('風の力は朝の初めは０で、一刻後に１になります。短く区切り、毎回その区切りの初めに測った風の強さを、その幅の間だけ足そう。区切りの数を替えると合計はどう変わるかな。',
 [strokes],({steps})=>[['風を足した控え',series(windIntegralTrace(Number(steps)))],['一刻に受ける量の正確な値','1/3']],
 [{steps:'2'},{steps:'4'},{steps:'8'}]);
const cooling=measurement('冷える灯りを、今の明るさを手がかりに一刻先まで計算しよう。一刻を一度に進める場合と、二つや四つに分ける場合で、負の数や、計算どおりに減っているかを比べよう。',
 [strokes],({steps})=>{
  const trace=coolingTrace(Number(steps));
  return [['区切りごとの明るさ',series(trace)],['負の明るさ',trace.some(value=>value<0)?'計算で生じた':'生じなかった'],
   ['一刻後の実際の明るさ',display(Math.exp(-3))]];
 },[{steps:'1'},{steps:'2'},{steps:'4'}]);
const swirl=measurement('灯りは池の縁を回ります。横と高さの動きを、どちらも今いる同じ場所で測ってから進めます。二つ、四つ、八つに区切って、岸からはみ出した誤差を比べよう。',
 [strokes],({steps})=>{
  const trace=windRotationTrace(Number(steps));
  const {x,y}=trace.at(-1);
  return [['一刻後に着いた場所','横 '+display(x)+'、高さ '+display(y)],
   ['中心から離れた距離',display(Math.hypot(x,y))],['本来の池の縁までの距離',1]];
 },[{steps:'2'},{steps:'4'},{steps:'8'}],({steps})=>{
  const marks=windRotationTrace(Number(steps)).map(({x,y})=>[x,y]);
  const caption='池の縁は金色の線。計算で求めた灯りの通り道が青い線です。';
  const plot=pathPlot(time=>[Math.cos(time),Math.sin(time)],caption,{max:1,x0:0,x1:1.4,y0:0,y1:1.4,marks});
  plot.series[1].line=true;
  return {caption,render(document){
   const container=document.createElement('div');
   drawQuestChart(container,plot);
   container.querySelector('figcaption')?.remove();
   return container;
  }};
 });
const samples=['samples','風を測る回数',{'4':'４回','16':'16回','64':'64回'}];
const teams={amber:7048,blue:1049};
const fields=[['team','くじを持つ係',{amber:'琥珀の札',blue:'藍の札'}],samples];
function observations({team,samples}){
 const amount=monteCarloWind(teams[team],Number(samples));
 return [['見積もった風の量',display(amount)],['正確な量1/3からの差',display(Math.abs(amount-1/3))]];
}
const sampling=measurement('一刻の中で風を測る時刻をくじで決めます。一部の時刻へ片寄らないくじです。二人の係のくじを選び、出た時刻に風を測って平均を比べよう。',fields,observations,
 [{team:'amber',samples:'4'},{team:'blue',samples:'4'},{team:'blue',samples:'16'}]);
const variation=measurement('くじを16回引く日と64回引く日を比べます。風を測る時刻をそれぞれ別に引き、二人の係で、見積もりとばらつきの目安を確かめよう。',fields,
 conditions=>[...observations(conditions),['同じ回数で繰り返し測るときのばらつきの目安',display(Math.sqrt(4/(45*Number(conditions.samples))))]],
 [{team:'amber',samples:'16'},{team:'amber',samples:'64'},{team:'blue',samples:'16'},{team:'blue',samples:'64'}]);

export const observatoryWindPlay=changingConditions([estimate,accumulation,cooling,swirl,sampling,variation]);
