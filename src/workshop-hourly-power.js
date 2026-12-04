import {changingConditions,measurement} from './workshop-measurements.js';
import {workshopCanvasPicture} from './workshop-observation-charts-experiments.js';
import {householdPowerCoverage,householdPowerMinutes,householdPowerSums} from './workshop-household-power-data.js';

const hourSamples={full:'2010-07-01T00',one:'2010-07-15T14',many:'2010-08-17T21'};
const formatAverage=n=>(n/60000).toFixed(4);
const summarizeHour=measurement('一分ずつ測った灯りの記録を、一時間分にまとめます。読めなかった分を空けておく場合と、ゼロと書いた場合で、帳面を比べよう。',
  [['sample','見たい一時間',{full:'七月、記録のそろった一時間',one:'七月、一分だけ印がない時間',many:'八月、印がほとんどない時間'}],
   ['missing','印がない分の扱い',{keep:'分からないと示す',zero:'使った量をゼロと見なす'}]],({sample,missing})=>{
    const readings=householdPowerMinutes[hourSamples[sample]];
    const present=readings.filter(([,value])=>value!==null);
    const sum=present.reduce((total,[,value])=>total+value,0);
    const gaps=60-present.length;
    return [['残った測定の数',present.length+'／60'],['測定がなかった分',gaps],
      ['一時間の平均の強さ',gaps&&missing==='keep'?'分からない':formatAverage(sum)],
      ['平均に含めた実測以外の値',missing==='zero'?gaps:0]];
  },[{sample:'full',missing:'keep'},{sample:'one',missing:'keep'},{sample:'one',missing:'zero'},
    {sample:'many',missing:'zero'},{sample:'many',missing:'keep'}]);
const missingCoverage=measurement('帳面全体と、七月・八月の帳面を順番に確認します。全体の割合が小さくても、月によって違いが見えるか数えよう。',
  [['window','測定を数える範囲',{all:'一軒のはじめから終わりまで',july:'七月だけ',august:'八月だけ'}]],({window})=>{
    const [minutes,missing]=householdPowerCoverage[window==='all'?'all':window==='july'?'2010-07':'2010-08'];
    return [['測る予定だった分',minutes],['測れなかった分',missing],['測れなかった割合',(100*missing/minutes).toFixed(3)+'%']];
  },[{window:'all'},{window:'july'},{window:'august'}]);
const scope=measurement('西風の村の人からも灯りの相談が来ました。長い帳面でも、同じ一軒の記録が続いているとき、どこまで答えられるか調べよう。',
  [['question','今調べたいこと',{home:'同じ一軒の以前の測定',elsewhere:'別の家の灯りの量',missing:'測定できなかった日の量'}]],({question})=>{
    return [['答えに使えること',question==='home'?'測定が残る時間は比べられる':question==='elsewhere'?'ほかの家の測定が必要':'未記録の値は帳面から確定できない']];
  },[{question:'home'},{question:'elsewhere'},{question:'missing'}]);

const periods={learn:{from:7*24,length:30*24,label:'六月、見積もり方を選ぶ'},test:{from:37*24,length:31*24,label:'七月、後から確かめる'}};
const methods={day:{lag:24,label:'前日の同じ時刻'},week:{lag:168,label:'先週の同じ時刻'}};
function observed({period,scope}){
  const {from,length}=periods[period];
  return householdPowerSums.slice(from,from+length).map((actual,i)=>({
    actual,day:householdPowerSums[from+i-methods.day.lag],week:householdPowerSums[from+i-methods.week.lag],
  })).filter(({actual,day,week})=>actual!==null&&day!==null&&week!==null&&(scope==='all'||actual>=120000));
}
function statistics(rows,method){
  const errors=rows.map(r=>r[method]-r.actual);
  return {count:errors.length,mae:errors.reduce((s,n)=>s+Math.abs(n),0)/errors.length,
    bias:errors.reduce((s,n)=>s+n,0)/errors.length,low:errors.filter(n=>n<0).length};
}
const periodsChoice=Object.fromEntries(Object.entries(periods).map(([key,value])=>[key,value.label]));
const methodsChoice=Object.fromEntries(Object.entries(methods).map(([key,value])=>[key,value.label]));
function display(groups,method){
  const r=statistics(groups,method);
  return [['比べられた時間',r.count],['ずれの大きさの平均',formatAverage(r.mae)],
    ['見込みから実際を引いた平均',formatAverage(r.bias)],['実際より少なく見込んだ時間',r.low+'／'+r.count]];
}
const compareMonths=measurement('六月の帳面で二つの方法を比べ、あとから届いた七月にも同じ方法を当てます。記録と両方の見込みがそろった時間で比べよう。',
  [['period','調べる帳面',periodsChoice],['method','使った予想',methodsChoice]],
  ({period,method})=>display(observed({period,scope:'all'}),method),
  [{period:'learn',method:'day'},{period:'learn',method:'week'},{period:'test',method:'week'},{period:'test',method:'day'}]);
const scopes={all:'比べられる時間を全部',peak:'灯りを多く使った時間だけ'};
const largeDemand=measurement('七月の帳面をもう一度開きます。見込んだ量は平均で多めだったようです。いつもより多く使った時間だけを取り出すと、どうなるでしょう。',
  [['scope','比べる時間',scopes],['method','使った予想',methodsChoice]],
  ({scope,method})=>display(observed({period:'test',scope}),method),
  [{scope:'all',method:'day'},{scope:'peak',method:'day'},{scope:'peak',method:'week'},{scope:'all',method:'week'}],
  ({scope,method})=>workshopCanvasPicture('各時間のずれ。中央から下は、実際より少なく見込んだ時間。',ctx=>{
    const {width,height}=ctx.canvas;
    ctx.fillStyle='#f3e1b4';ctx.fillRect(0,0,width,height);
    ctx.fillStyle='#57432b';ctx.fillRect(0,Math.floor(height/2),width,1);
    const hours=observed({period:'test',scope});
    const step=width/hours.length;
    hours.forEach((row,i)=>{
      const err=(row[method]-row.actual)/60000;
      const delta=Math.min(Math.abs(err),6)*height/12;
      ctx.fillStyle=err<0?'#9d3825':'#266357';
      ctx.fillRect(i*step,err<0?height/2:height/2-delta,Math.max(1,step*.75),delta);
    });
  }));
const storeEnough=measurement('見込みが少なすぎた時間に使える灯りを予め足します。予備を増やすと備えが足りない時間と、使わない分はどう変わるでしょう。',
  [['method','使った予想',methodsChoice],['reserve','足す予備',{none:'予備を入れない',one:'強さ1目盛り分',two:'強さ2目盛り分'}]],({method,reserve})=>{
    const rows=observed({period:'test',scope:'peak'});
    const extra=(reserve==='none'?0:reserve==='one'?1:2)*60000;
    return [['備えが足りなかった時間',rows.filter(row=>row[method]+extra<row.actual).length+'／'+rows.length],
      ['備えの余った時間',rows.filter(row=>row[method]+extra>row.actual).length+'／'+rows.length]];
  },[{method:'day',reserve:'none'},{method:'day',reserve:'one'},{method:'day',reserve:'two'},{method:'week',reserve:'one'}]);

export const workshopHourlyPower={
  'workshop-keep-power-outages-missing-and-build-an-hourly-record':changingConditions([summarizeHour,missingCoverage,scope]),
  'workshop-test-power-predictions-by-time-and-check-the-cost-of-missed-peaks':changingConditions([compareMonths,largeDemand,storeEnough]),
};
