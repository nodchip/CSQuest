import {changingConditions,measurement} from './workshop-measurements.js';
import {colorGrid} from './workshop-graphics-experiments.js';

const oldTimes=[40,47,41,55,48,43];
const newTimes=[34,44,37,46,46,36];
const differences=oldTimes.map((time,index)=>time-newTimes[index]);
const slowTraveler=-23;
const independentTimes=[[31,42,39,45,36,34],[32,35,43,52,42,40]];
const successCounts=[[7,1],[3,5]];
const sum=values=>values.reduce((total,value)=>total+value,0);
const average=values=>sum(values)/values.length;
const format=(value,digits=3)=>value.toFixed(digits);
function sampleVariance(values) {
  const mean=average(values);
  return sum(values.map(value=>(value-mean)**2))/(values.length-1);
}

// Substituting t = sqrt(df) * tan(angle) turns the infinite t tail into a finite integral.
function tArea(df,from) {
  const panels=128;
  const step=(Math.PI/2-from)/panels;
  let area=Math.cos(from)**(df-1);
  for(let i=1;i<panels;i++){
    area+=(i%2===0?2:4)*Math.cos(from+i*step)**(df-1);
  }
  return area*step/3;
}
function twoSidedT(statistic,df) {
  return tArea(df,Math.atan(Math.abs(statistic)/Math.sqrt(df)))/tArea(df,0);
}
function tSummary(mean,standardError,df) {
  const statistic=mean/standardError;
  let lower=0,upper=10;
  for(let i=0;i<34;i++){
    const middle=(upper+lower)/2;
    if(twoSidedT(middle,df)>0.05)lower=middle;
    else upper=middle;
  }
  const margin=(lower+upper)/2*standardError;
  return {mean,p:twoSidedT(statistic,df),interval:[mean-margin,mean+margin]};
}
function pairedTest(values) {
  return tSummary(average(values),Math.sqrt(sampleVariance(values)/values.length),values.length-1);
}
function unequalGroups([left,right]) {
  const a=sampleVariance(left)/left.length;
  const b=sampleVariance(right)/right.length;
  return tSummary(average(left)-average(right),Math.sqrt(a+b),(a+b)**2/(a*a/(left.length-1)+b*b/(right.length-1)));
}
function combinations(n,k) {
  let count=1;
  for(let i=1;i<=k;i++)count=count*(n-i+1)/i;
  return count;
}
function countTables([[hitA,missA],[hitB,missB]]) {
  const groupA=hitA+missA, groupB=hitB+missB;
  const successes=hitA+hitB, failures=missA+missB;
  // For fixed margins the denominator is shared. Sum tables no more likely than the observed table.
  const ways=hits=>combinations(successes,hits)*combinations(failures,groupA-hits);
  const observed=ways(hitA);
  let tail=0;
  for(let hits=Math.max(0,groupA-failures);hits<=Math.min(successes,groupA);hits++){
    const count=ways(hits);
    if(count<=observed)tail+=count;
  }
  return {p:tail/combinations(groupA+groupB,groupA),counts:[hitA+'/'+groupA,hitB+'/'+groupB]};
}
function directionReadings({mean,p,interval}) {
  return [['平均の差',format(mean)+'秒'],['もともと差がないとして、この差とばらつきがどれほど珍しいか',format(p*100,3)+'％'],
    ['平均差の推定範囲（95％）',interval.map(value=>format(value)).join('〜')+'秒']];
}
const sample=['sample','並べる旅人の札',{early:'最初の六人',all:'遅かった七人目も加える'}];
const sampleValues=({sample})=>sample==='all'?[...differences,slowTraveler]:differences;
function timePlot(values) {
  const width=184,height=78;
  return {width,height,caption:'旅人ごとの時間差。目盛りはマイナス24秒から12秒で共通。右ほど新しい道案内で早く着きました。',
    readPixels(document) {
      const canvas=document.createElement('canvas');
      canvas.width=width;
      canvas.height=height;
      const context=canvas.getContext('2d');
      const x=value=>12+(value+24)*4.4;
      context.fillStyle='#f6edd3';
      context.fillRect(0,0,width,height);
      context.fillStyle='#44433b';
      context.fillRect(x(-24),48,x(12)-x(-24),1);
      context.font='10px sans-serif';
      context.textAlign='center';
      for(let value=-24;value<=12;value+=6){
        context.fillRect(x(value),48,1,4);
        context.fillText(String(value),x(value),65);
      }
      context.fillStyle='#264f53';
      const stacked=new Map();
      for(const value of values){
        const row=stacked.get(value)??0;
        context.beginPath();
        context.arc(x(value),35-row*8,3.5,0,2*Math.PI);
        context.fill();
        stacked.set(value,row+1);
      }
      return context.getImageData(0,0,width,height).data;
    }};
}
function timePairs({pair}) {
  const newSlips=newTimes.map((time,index)=>({time,slip:index+1}));
  if(pair==='sorted')newSlips.sort((a,b)=>a.time-b.time);
  return oldTimes.map((oldTime,index)=>({oldSlip:index+1,oldTime,newSlip:newSlips[index].slip,newTime:newSlips[index].time}));
}
const pairing=changingConditions([
  measurement('六人が、古い案内と新しい案内を両方試しました。旅人の札で秒数を合わせた場合と、新しい案内の秒数を短い順に並べて合わせた場合を比べましょう。古い案内でかかった秒数から、新しい案内の秒数を引きます。',[
    ['pair','二枚の記録を組にする方法',{labels:'同じ旅人の札をそろえる',sorted:'新しい案内の秒数だけ短い順に並べる'}],
  ],settings=>{
    const pairs=timePairs(settings);
    const values=pairs.map(({oldTime,newTime})=>oldTime-newTime);
    return [['上から六人の時間差',values.join('、')+'秒'],['平均の差',format(average(values))+'秒'],
      ['一番早い差と遅い差の開き',Math.max(...values)-Math.min(...values)+'秒'],
      ['札の組',settings.pair==='labels'?'同じ人どうしがそろった':'別の人の時間が混ざった'],
      ...pairs.map(({oldSlip,oldTime,newSlip,newTime})=>['古い札'+oldSlip,oldTime+'秒。新しい札'+newSlip+'は'+newTime+'秒'])];
  },[{pair:'labels'},{pair:'sorted'}],settings=>timePlot(timePairs(settings).map(({oldTime,newTime})=>oldTime-newTime))),
  measurement('同じ旅人の札をそろえて、差の平均がどのくらい確かか調べます。最初の六人と、途中で案内が読めなかった七人目を加えた場合を比べます。引く順を入れ替えた場合は、どちらが早いと読めばよいでしょう。',[
    sample,['direction','引く順',{gain:'古い案内から新しい案内を引く',delay:'新しい案内から古い案内を引く'}],
  ],settings=>{
    const values=sampleValues(settings).map(value=>settings.direction==='gain'?value:-value);
    return directionReadings(pairedTest(values));
  },[{sample:'early',direction:'gain'},{sample:'early',direction:'delay'},{sample:'all',direction:'gain'}]),
]);

function spreadReadings(settings) {
  const values=sampleValues(settings);
  const sorted=[...values].sort((a,b)=>a-b);
  const middle=(sorted.length-1)/2;
  const median=average([sorted[Math.floor(middle)],sorted[Math.ceil(middle)]]);
  const mean=average(values);
  return [['旅人ごとの差',values.join('、')+'秒'],['平均の差',format(mean,2)+'秒'],['真ん中の差',format(median,2)+'秒'],
    ['ばらつき一つ分と比べた平均差',format(mean/Math.sqrt(sampleVariance(values)))+'倍']];
}
const outlier=changingConditions([
  measurement('最初の六人の札を、一人ずつ同じ目盛りの図に置きます。七人目は新しい案内で23秒遅く着きました。七枚目の札を加え、六人の点の位置と平均がどう変わるか比べましょう。',[
    sample,
  ],spreadReadings,[{sample:'early'},{sample:'all'}],settings=>timePlot(sampleValues(settings))),
  measurement('七人目の記録には、門前で札を読み直したと書いてあります。帳面を残すとき、最初の六人の集計と七人全員の集計を、どう見比べられるでしょう。',[
    ['record','帳面に残す内容',{time:'秒数だけを残す',condition:'秒数と門前の書き付けを残す'}],sample,
  ],settings=>[...spreadReadings(settings),
    ['七人目が遅れたときの書き付け',settings.record==='condition'?'門前の札を読み直した':'帳面には残らない']],
  [{record:'time',sample:'all'},{record:'condition',sample:'early'},{record:'condition',sample:'all'}]),
]);

const cases={same:'同じ六人が二つの案内を使った時間',other:'別々の組が一度ずつ使った時間',signs:'印を読めた人と読めなかった人の人数'};
const ways={same:'一人ずつ札をそろえて時間の差を比べる',other:'別の組として時間の平均を比べる',signs:'読めた人数と読めなかった人数を並べる'};
const caseField=['case','開く帳面',cases];
function caseStatistics(caseFile) {
  if(caseFile==='signs'){
    const {counts,p}=countTables(successCounts);
    return {p,readings:[['二区画で印を読めた人数',counts.join(' と ')+'人'],
      ['差がないと置いたとき、同じかもっと珍しい人数の組が出る割合',format(p*100,3)+'％']]};
  }
  const result=caseFile==='same'?pairedTest(differences):unequalGroups(independentTimes);
  return {p:result.p,readings:directionReadings(result)};
}
const separate=changingConditions([
  measurement('工房に三つの帳面が届きました。同じ人を二度測った帳面、別々の人を測った帳面、地図の印が読めたか数えた帳面です。どこまで札を組にできるか、使う数え方を変えて試します。',[
    caseField,['way','数え方',ways],
  ],({case:caseFile,way})=>{
    if(caseFile===way)return caseStatistics(caseFile).readings;
    if(way==='same')return [['札を組にできるか','前と後で同じ人の札がそろっていない']];
    if(caseFile==='same'&&way==='other')return [['帳面の記録','同じ人を二度測っているので、別の組としては扱えない']];
    return [['帳面の記録',caseFile==='signs'?'秒数の欄がない':'読めた人数ではなく、一人ずつの秒数を記録した']];
  },[{case:'same',way:'same'},{case:'other',way:'same'},{case:'other',way:'other'},{case:'signs',way:'signs'}],
  ({case:caseFile,way})=>colorGrid(Object.keys(cases).map(key=>key!==caseFile?[39,50,64]:key===way?[113,171,222]:[217,111,93]),
    3,'左は同じ人の時間、中央は別の組の時間、右は印が読めた人数。何が数えられたかは下に表示します。',22)),
  measurement('それぞれの帳面に合う数え方で計算し、前もって決めておいた「20回に一度より少ない」という目安に照らします。目安を下回らない場合も、二つが同じだと言い切れるわけではありません。',[
    caseField,
  ],({case:caseFile})=>{
    const {p,readings}=caseStatistics(caseFile);
    return [...readings,['決めておいた目安',p<0.05?'下回った':'下回らなかった。区別するには別の記録も必要']];
  },[{case:'same'},{case:'other'},{case:'signs'}]),
]);

export const workshopRouteTimeExperiments={
  'workshop-verify-paired-route-times-with-a-real-statistics-package':pairing,
  'workshop-explore-an-outlying-route-time-with-a-dot-plot-and-effect-sizes':outlier,
  'workshop-choose-tests-for-paired-independent-and-small-count-research':separate,
};
