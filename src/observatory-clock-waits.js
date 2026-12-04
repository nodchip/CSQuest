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
   ['一様分布の密度は、範囲の中では水平です。指数分布は0から始まり、右に裾が伸びます。','選んだ三つの分布は形と仮定が異なります。','小数で測っても、値が均等に出るという意味にはなりません。'][index],
   '時計の誤差には正負があり、正規分布のような対称な山で表す場合があります。指数分布の待ち時間は0以上です。一様分布では等しい幅を持つ範囲の確率が等しくなります。',
  ],
 })),
 uniform:trial([
  'F(5) − F(3) = 3/4 − 1/4 = 1/2。ちょうど4刻の確率は0',
  'F(5) − F(3) = 1/2。ちょうど4刻の確率は F(4) = 1/2',
  '範囲に3、4、5の整数が三つあるので 3/5。ちょうど4刻の確率は 1/5',
 ],0,index=>({
  lines:[
   '3刻までの累積確率は '+cdf.uniform(3)+'、5刻までの累積確率は '+cdf.uniform(5)+'。3刻より後から5刻までの確率は差の '+lampInterval('uniform',3,5)+' です。',
   ['密度がある連続分布では一点の幅が0なので、ちょうど4刻となる確率は0です。','F(4) は4刻以下の全体です。一点の確率は F(4) の値そのものではありません。','途中は整数の刻に限られません。積み上げた確率の差で、幅を持つ区間の確率を求めます。'][index],
  ],
  plot:cdfPlot('uniform',1,7,[1,3,5,7],'一様分布の累積確率。1刻では0、3刻で 1/4、5刻で 3/4、7刻では1です。横軸は時刻、縦軸はその時刻までの確率です。'),
 })),
 exponential:trial([
  'F(2)=3/4。そのまま1刻より後から2刻までの確率になる',
  'F(1) + F(2) = 5/4。二つの時刻までの確率を足す',
  'F(2) − F(1) = 3/4 − 1/2 = 1/4。最初の1刻の確率を引く',
 ],2,index=>({
  lines:[
   '1刻までの確率は '+cdf.exponential(1)+'、2刻までの確率は '+cdf.exponential(2)+'。範囲を切り出すと差の '+lampInterval('exponential',1,2)+' です。',
   ['2刻までには、最初の1刻も含まれています。','二つの累積区間は重なっています。確率が1を超えるのは範囲を重複して数えたためです。','終点までの累積値から出発点までの累積値を引けば、求める区間だけが残ります。'][index],
  ],
  plot:cdfPlot('exponential',0,4,[0,1,2,4],'指数分布の累積確率。0刻では0、1刻で 1/2、2刻で 3/4、4刻で 15/16 です。時間が増えるにつれて1に近づきます。'),
 })),
 normal:trial([
  '平均0の正規分布なら、誤差が0以下になる確率は0',
  '平均0の正規分布では、誤差が0以下となる確率は 1/2。ちょうど0の確率は0',
  '平均0の値に確率が集まるので、ちょうど0となる確率は1',
 ],1,index=>({
  lines:[
   '誤差が0より小さくなる側と正になる側は対称です。F(0) は '+cdf.normal(0)+'。値がちょうど0の確率は '+lampInterval('normal',0,0)+' です。',
   ['0以下には、負の誤差もすべて含まれます。','正規分布の密度は平均の位置で最も高くなりますが、確率は幅を持つ区間の面積です。','期待値0は分布の中心です。誤差がそこに必ず一致するという意味にはなりません。'][index],
  ],
  plot:cdfPlot('normal',-3,3,[-3,0,3],'平均0で標準偏差1の正規分布の累積確率。負の側から増え、誤差0で 1/2 を通り、正の側で1に近づきます。'),
 })),
 moments:trial([
  '期待値は値を確率で重みづけした平均。分散は平均との差を二乗し、確率で重みづけした平均',
  '期待値は最も出やすい値。分散は平均との差をそのまま足した値',
  '期待値は中央値。分散は値の二乗の平均と常に同じ',
 ],0,index=>({
  lines:[
   ['平均との差は正負が打ち消し合うので、二乗して広がりを表します。','最も出やすい値は最頻値です。平均との差を重み付きで足すと打ち消し合って0になります。','値の二乗の平均から、平均の二乗を引くと分散です。平均が0なら二つは一致します。'][index],
   '離散分布では各値にその確率を掛けて足し、密度を持つ連続分布では値に密度を掛けて積分します。分散では、値の代わりに平均との差の二乗を使います。',
  ],
 })),
 discreteMoments:trial([
  '期待値は 1/2、分散は0。0と1を半分ずつと見なす',
  '期待値は 1/4、分散は 1/4。0と1を二乗しても変わらないので分散も同じ',
  '期待値は 1/4、分散は 3/16。二乗の平均 1/4 から、平均の二乗 1/16 を引く',
 ],2,index=>{
  const {mean,variance}=indicatorMoments(1/4);
  return {lines:[
   '選んだ期待値と分散は '+['1/2 と0','1/4 と 1/4','1/4 と 3/16'][index]+' です。',
   '重みを使うと平均は 0×(3/4)+1×(1/4)='+mean+'。分散は 1/4−(1/4)²=3/16、つまり '+variance+' です。',
  ]};
 }),
 continuousMoments:trial([
  '平均は4。分散は2。平均から区間の端までの距離が2だから',
  '平均は4。幅4を二乗して12で割るので、分散は 4/3',
  '平均は1。密度は 1/4 なので、分散は 1/4',
 ],1,index=>{
  const {mean,second,variance}=uniformTimeMoments(2,6);
  return {lines:[
   '選んだ平均と分散は '+['4と2','4と 4/3','1と 1/4'][index]+' です。分布は2刻から6刻で、中心は '+mean+' 刻です。',
   '密度 1/4 を使い、時刻の二乗を2刻から6刻まで積分した平均は (6³−2³)/12=52/3。これから平均の二乗16を引くと 4/3 です。',
   '小数にすると二乗の平均は約 '+second.toFixed(3)+'、分散は約 '+variance.toFixed(3)+' です。',
  ]};
 }),
};

export function drawLampCdf(report,plot){
 if(plot)drawQuestChart(report,plot);
}
