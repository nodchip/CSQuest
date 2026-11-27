import {continuousCdf} from './continuous-distributions.js';
import {drawQuestChart} from './quest-chart.js';

const cdf={
 uniform:x=>continuousCdf('uniform',x-2),
 exponential:x=>continuousCdf('exponential',x*Math.LN2),
 normal:x=>continuousCdf('normal',x+2),
};

export function lampInterval(model,left,right){
 return cdf[model](right)-cdf[model](left);
}

export function indicatorMoments(p){
 return {mean:p,variance:p*(1-p)};
}

export function uniformTimeMoments(left,right){
 const mean=(left+right)/2;
 const second=(right**3-left**3)/(3*(right-left));
 return {mean,second,variance:(right-left)**2/12};
}

function cdfPlot(model,left,right,tickValues,caption){
 return {
  caption,
  ticks:tickValues.map(value=>[(value-left)/(right-left),value]),
  verticalTicks:[[0,'0'],[0.5,'0.5'],[1,'1']],
  series:[{color:'#3057a5',points:Array.from({length:25},(_,index)=>{
   const x=index/24;
   return [x,cdf[model](left+(right-left)*x)];
  })}],
 };
}

function trial(choices,answer,describe){
 return {choices,answer,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['試す札を一つ選びましょう。']};
  return {ok:selected[0]===answer,...describe(selected[0])};
 }};
}

export const clockTrials={
 models:trial([
  '同じ長さの区間が同じ確率なら正規、左右対称の山なら指数、待ち時間なら一様',
  '同じ長さの区間が同じ確率なら一様、左右対称の釣り鐘形なら正規、一定の発生率で最初まで待つなら指数',
  '値を小数で測る三つの模型は、いずれも一様分布になる',
 ],1,index=>({
  lines:[
   ['一様分布の密度は、範囲の中では水平です。指数分布は０から始まり、右に裾が伸びます。','選んだ三つの分布は形と仮定が異なります。','小数で測っても、値が均等に出るという意味にはなりません。'][index],
   '時計の誤差には正負があり、正規分布のような対称な山で表す場合があります。指数分布の待ち時間は０以上です。一様分布では等しい幅を持つ範囲の確率が等しくなります。',
  ],
 })),
 uniform:trial([
  'F(5) − F(3) = 3/4 − 1/4 = 1/2。ちょうど４刻の確率は０',
  'F(5) − F(3) = 1/2。ちょうど４刻の確率は F(4) = 1/2',
  '範囲に３、４、５の整数が三つあるので 3/5。ちょうど４刻の確率は 1/5',
 ],0,index=>({
  lines:[
   '３刻までの累積確率は '+cdf.uniform(3)+'、５刻までの累積確率は '+cdf.uniform(5)+'。３刻より後から５刻までの確率は差の '+lampInterval('uniform',3,5)+' です。',
   ['密度がある連続分布では一点の幅が０なので、ちょうど４刻となる確率は０です。','F(4) は４刻以下の全体です。一点の確率は F(4) の値そのものではありません。','途中は整数の刻に限られません。積み上げた確率の差で、幅を持つ区間の確率を求めます。'][index],
  ],
  plot:cdfPlot('uniform',1,7,[1,3,5,7],'一様分布の累積確率。１刻では０、３刻で 1/4、５刻で 3/4、７刻では１です。横軸は時刻、縦軸はその時刻までの確率です。'),
 })),
 exponential:trial([
  'F(2)=3/4。そのまま１刻より後から２刻までの確率になる',
  'F(1) + F(2) = 5/4。二つの時刻までの確率を足す',
  'F(2) − F(1) = 3/4 − 1/2 = 1/4。最初の１刻の確率を引く',
 ],2,index=>({
  lines:[
   '１刻までの確率は '+cdf.exponential(1)+'、２刻までの確率は '+cdf.exponential(2)+'。範囲を切り出すと差の '+lampInterval('exponential',1,2)+' です。',
   ['２刻までには、最初の１刻も含まれています。','二つの累積区間は重なっています。確率が１を超えるのは範囲を重複して数えたためです。','終点までの累積値から出発点までの累積値を引けば、求める区間だけが残ります。'][index],
  ],
  plot:cdfPlot('exponential',0,4,[0,1,2,4],'指数分布の累積確率。０刻では０、１刻で 1/2、２刻で 3/4、４刻で 15/16 です。時間が増えるにつれて１に近づきます。'),
 })),
 normal:trial([
  '平均０の正規分布なら、誤差が０以下になる確率は０',
  '平均０の正規分布では、誤差が０以下となる確率は 1/2。ちょうど０の確率は０',
  '平均０の値に確率が集まるので、ちょうど０となる確率は１',
 ],1,index=>({
  lines:[
   '誤差が０より小さくなる側と正になる側は対称です。F(0) は '+cdf.normal(0)+'。値がちょうど０の確率は '+lampInterval('normal',0,0)+' です。',
   ['０以下には、負の誤差もすべて含まれます。','正規分布の密度は平均の位置で最も高くなりますが、確率は幅を持つ区間の面積です。','期待値０は分布の中心です。誤差がそこに必ず一致するという意味にはなりません。'][index],
  ],
  plot:cdfPlot('normal',-3,3,[-3,0,3],'平均０で標準偏差１の正規分布の累積確率。負の側から増え、誤差０で 1/2 を通り、正の側で１に近づきます。'),
 })),
 moments:trial([
  '期待値は値を確率で重みづけした平均。分散は平均との差を二乗し、確率で重みづけした平均',
  '期待値は最も出やすい値。分散は平均との差をそのまま足した値',
  '期待値は中央値。分散は値の二乗の平均と常に同じ',
 ],0,index=>({
  lines:[
   ['平均との差は正負が打ち消し合うので、二乗して広がりを表します。','最も出やすい値は最頻値です。平均との差を重み付きで足すと打ち消し合って０になります。','値の二乗の平均から、平均の二乗を引くと分散です。平均が０なら二つは一致します。'][index],
   '離散分布では各値にその確率を掛けて足し、密度を持つ連続分布では値に密度を掛けて積分します。分散では、値の代わりに平均との差の二乗を使います。',
  ],
 })),
 discreteMoments:trial([
  '期待値は 1/2、分散は０。０と１を半分ずつと見なす',
  '期待値は 1/4、分散は 1/4。０と１を二乗しても変わらないので分散も同じ',
  '期待値は 1/4、分散は 3/16。二乗の平均 1/4 から、平均の二乗 1/16 を引く',
 ],2,index=>{
  const {mean,variance}=indicatorMoments(1/4);
  return {lines:[
   '選んだ期待値と分散は '+['1/2 と０','1/4 と 1/4','1/4 と 3/16'][index]+' です。',
   '重みを使うと平均は 0×(3/4)+1×(1/4)='+mean+'。分散は 1/4−(1/4)²=3/16、つまり '+variance+' です。',
  ]};
 }),
 continuousMoments:trial([
  '平均は４。分散は２。平均から区間の端までの距離が２だから',
  '平均は４。幅４を二乗して12で割るので、分散は 4/3',
  '平均は１。密度は 1/4 なので、分散は 1/4',
 ],1,index=>{
  const {mean,second,variance}=uniformTimeMoments(2,6);
  return {lines:[
   '選んだ平均と分散は '+['４と２','４と 4/3','１と 1/4'][index]+' です。分布は２刻から６刻で、中心は '+mean+' 刻です。',
   '密度 1/4 を使い、時刻の二乗を２刻から６刻まで積分した平均は (6³−2³)/12=52/3。これから平均の二乗16を引くと 4/3 です。',
   '小数にすると二乗の平均は約 '+second.toFixed(3)+'、分散は約 '+variance.toFixed(3)+' です。',
  ]};
 }),
};

export function drawLampCdf(report,plot){
 if(plot)drawQuestChart(report,plot);
}
