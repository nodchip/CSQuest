import {continuousCdf} from './continuous-distributions.js';
import {limitDistribution,limitSizes} from './limit-laws.js';

const stdNormal=z=>continuousCdf('normal',z+2);
const fraction=(count,total)=>Number(count)/Number(total);
const percent=value=>(100*value).toFixed(2)+'％';

export function averageTrialSummary(n){
 const {total,counts,bins,standard}=limitDistribution(n);
 return {
  n,
  within: fraction(bins[2],total),
  exactly: fraction(counts[n/2],total),
  standardized: fraction(standard,total),
  variance: 1/(4*n),
  sd: 1/(2*Math.sqrt(n)),
 };
}

export function lampTailApproximation(){
 const exact=1-averageTrialSummary(64).within;
 const normal=2*(1-stdNormal(2));
 const adjusted=2*(1-stdNormal(2.125));
 return {exact,normal,adjusted};
}

const summaries=limitSizes.map(averageTrialSummary);
const show=prop=>summaries.map(row=>percent(row[prop])).join('、');
const withinPlot={caption:'同じ範囲に平均が入る確率',heading:'0.375 から 0.625',values:summaries.map(row=>[row.n+'回',percent(row.within)])};
const standardPlot={caption:'標準化した平均が −1 より大きく 1 より小さい確率',heading:'範囲の確率',values:[...summaries.map(row=>[row.n+'回',percent(row.standardized)]),['正規分布',percent(stdNormal(1)-stdNormal(-1))]]};

function trial(choices,answer,describe){
 return {choices,answer,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['試す札を一つ選びましょう。']};
  return {ok:selected[0]===answer,...describe(selected[0])};
 }};
}

export const averageTrials={
 near:trial([
  '平均は試行回数が多くなると必ず 0.5 になる。ばらつきはなくなる',
  '平均が 0.375 から 0.625 までに入る確率は、この試行回数の順序で大きくなる',
  '平均がちょうど 0.5 になる確率は、この試行回数の順序で大きくなる',
 ],1,index=>({
  lines:[
   '４、16、64回の順に、平均が同じ範囲に入る確率は '+show('within')+' です。ぴったり 0.5 になる確率は '+show('exactly')+' です。',
   ['64回でも範囲から外れることがあります。','大数の弱法則では、独立で同じ分布の試行の平均が、一定の幅の中で期待値に近い確率が１に近づきます。','許された範囲に入ることと、一つの値にぴったり一致することを分けます。'][index],
  ],
  plot:withinPlot,
 })),
 shared:trial([
  '同じ札の結果を64回写しても、平均が 0.375 から 0.625 に入る確率は０',
  '64個の記録があれば同じ 0.967 になる。各記録に表裏が出る割合は半々だから',
  '平均は必ず 0.5 になる。各記録の期待値は 0.5 だから',
 ],0,index=>({
  lines:[
   '札を一回だけ投げて写すので、64個の値はすべて０か、すべて１です。平均の取りうる値も０と１だけです。',
   ['独立な試行に使った大数の法則の説明を、そのままこの記録には当てはめられません。','個々の値の確率が同じでも、値が一緒に変わる仕組みでは平均の分布が変わります。','期待値は平均的な位置です。一組の記録の値が、必ずそこに来るわけではありません。'][index],
  ],
 })),
 shrink:trial([
  '試行の平均の標準偏差は 0.5 で、試行回数を変えても同じ',
  '試行の平均の標準偏差は 0.5 ÷ n。試行回数が４倍になると、標準偏差は 1/4 になる',
  '試行の平均の分散は 1/(4n)、標準偏差は 1/(2√n)。16回から64回にすると標準偏差は半分になる',
 ],2,index=>({
  lines:[
   '16回の平均の標準偏差は '+summaries[1].sd+'、64回では '+summaries[2].sd+' です。',
   ['0.5 は一回の試行の標準偏差です。','分散は回数に反比例します。標準偏差にはその平方根を使います。','独立な値の和では分散を足し、平均を取るため n で割ると分散は n² で割られます。'][index],
  ],
 })),
 standard:trial([
  '平均との差を平均の標準偏差で割る。その分布は試行数が増えると標準正規分布に近づく',
  '平均との差を調整せずそのまま比べる。その分布は標準正規分布に近づく',
  '正規分布と中心が同じなら、４回の場合にも確率が完全に一致する',
 ],0,index=>({
  lines:[
   ['標準化して共通の尺度にすると、分布の形を比べられます。','平均との差をそのまま比べると、試行数が増すごとに０のまわりに集まります。','正規分布は連続で、４回の実験で起こる平均の値は５通りです。'][index],
   '独立で同じ分布の試行で、期待値と正の有限な分散があるとします。平均から期待値を引き、平均の標準偏差で割った値の分布は、中心極限定理によって標準正規分布に近づきます。',
   '標準化した値が −1 と 1 の間に入る確率を比べます。両端を含めないと、この三つでは '+show('standardized')+' です。標準正規分布では約 '+percent(stdNormal(1)-stdNormal(-1))+' です。',
  ],
  plot:standardPlot,
 })),
 approximation:trial([
  '64回で22回以下か42回以上になる確率を求めれば、平均が範囲を外れる確率と同じ',
  '範囲内の点灯は24回から40回。正規分布で近似するなら区切りを 23.5 回と 40.5 回に置く',
  '中心極限定理を使うと、64回の平均の確率は二項分布と正規分布で完全に一致する',
 ],1,index=>{
  const {exact,normal,adjusted}=lampTailApproximation();
  return {lines:[
   ['平均が 0.375 未満になるのは23回以下、0.625 を越すのは41回以上です。','整数の回数を連続な曲線で表すため、24回の左の半分と40回の右の半分までを範囲に入れます。','有限回の二項分布は整数の点に確率を持ち、連続な正規分布による答えは近似です。'][index],
   '正確な範囲外の確率は '+percent(exact)+'。24回と40回でそのまま切る正規近似は '+percent(normal)+'、23.5回と40.5回で切る連続補正つきの近似は '+percent(adjusted)+' です。',
   'この例では、連続補正を使うと、ちょうど24回と40回が範囲内に含まれることが反映されます。',
  ]};
 }),
};

export function drawAverageSummary(report,plot){
 if(!plot)return;
 const {caption,heading,values}=plot;
 const rows=values.map(([n,value])=>'<tr><th scope="row">'+n+'</th><td>'+value+'</td></tr>').join('');
 report.insertAdjacentHTML('beforeend','<table class="quest-study-table"><caption>'+caption+'</caption><thead><tr><th scope="col">条件</th><th scope="col">'+heading+'</th></tr></thead><tbody>'+rows+'</tbody></table>');
}
