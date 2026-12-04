import {changingConditions,measurement} from './workshop-measurements.js';
import {workshopCanvasPicture as picture} from './workshop-observation-charts-experiments.js';
import {benchmarkSearch} from './search-benchmark.js';
import {archiveSearchMeasurementCases} from './workshop-time-the-same-archive-queries-at-two-scales.js';

const shelf=['size','棚の本の冊数',{4096:'4,096冊',65536:'65,536冊'}];
const where=['target','探している本',{first:'先頭にある本',middle:'真ん中の本',last:'最後の本',absent:'棚にない本'}];
const booksBySize=Object.fromEntries([4096,65536].map(size=>[size,Int32Array.from({length:size},(_,i)=>i)]));
const methods={linear:'左から順に調べる',binary:'真ん中から範囲を半分ずつ絞る'};
function compare(size,target){
  const key={first:0,middle:size/2,last:size-1,absent:size}[target];
  return Object.keys(methods).map(method=>benchmarkSearch(booksBySize[size],key,method));
}
const counts=measurement('番号順の棚で、本を左から順に探す場合と、真ん中から範囲を絞る場合を比べよう。先頭にある本と棚にない本で、調べる回数の違いを見てね。',
  [shelf,where],
  row=>{
    const [linear,binary]=compare(Number(row.size),row.target);
    return [[methods.linear,linear.comparisons+'回'],[methods.binary,binary.comparisons+'回'],
      ['探した本',linear.index<0?'この棚にはない':(linear.index+1)+'冊目にあった']];
  },
  [{size:4096,target:'first'},{size:4096,target:'absent'},{size:65536,target:'absent'}],
  row=>picture('二つの探し方で調べた冊数',ctx=>{
    const results=compare(Number(row.size),row.target);
    for(const [i,{comparisons}] of results.entries()){
      const y=32+i*57;
      ctx.fillStyle='#c5d9cc';ctx.fillRect(25,y+24,230*Math.log2(comparisons+1)/17,19);
      ctx.fillStyle='#28483c';ctx.fillText(Object.values(methods)[i]+' '+comparisons+'回',25,y);
    }
    ctx.fillText('棒の幅は、回数の増え方を縮めて表示',25,149);
  }));
const prior=archiveSearchMeasurementCases.timings.reference.rows;
const observed=measurement('書庫係が前に測った記録を開きます。四種類の探し物を同じ回数だけ探した時間です。棚の大きさを変えて四回ずつの記録を読み、回数の増え方と時間の増え方を比べてね。',
  [shelf],
  row=>prior.filter(entry=>entry[0]===Number(row.size)).map(([,name,...times])=>[name,times.join('、')]),
  [{size:4096},{size:65536}]);
const design=measurement('今度は二つの探し方を比べる試験の支度をします。片方だけに棚を用意する分を足したり、探す本を変えたりすると、記録はどう変わるかな。',
  [['queries','探す本',{same:'両方とも棚にない本',different:'順に探す方だけ先頭の本'}],
    ['prepare','棚を用意する仕事',{omit:'両方とも除く',include:'範囲を絞る方だけ含める'}]],
  row=>{
    const size=4096;
    const [linear]=compare(size,row.queries==='same'?'absent':'first');
    const [,binary]=compare(size,'absent');
    const preparation=row.prepare==='include'?size:0;
    return [[methods.linear,linear.comparisons+'回'],[methods.binary,binary.comparisons+preparation+'回'],
      ['そろえていないもの',[...(row.queries==='different'?['探す本']:[]),...(preparation?['棚を用意する分']:[])].join('、')||'なし']];
  },
  [{queries:'same',prepare:'omit'},{queries:'different',prepare:'omit'},{queries:'same',prepare:'include'}]);
const archive=changingConditions([counts,observed,design]);

const rounds={
  usual:{bench:[19,22,18,24,20,17,25,21],index:[11.1,14,9.9,16,11.9,9,17.1,12.9]},
  noisy:{bench:[18,23,19,27,19,21,19,26],index:[11.1,14,9.9,16,11.9,9,17.1,12.9]},
};
function differences(row){
  const {bench,index}=rounds[row.rounds];
  const other=row.align==='shuffle'?[...index].reverse():index;
  return bench.map((value,i)=>value-other[i]);
}
function summary(row){
  const values=differences(row);
  const n=values.length;
  const mean=values.reduce((sum,value)=>sum+value,0)/n;
  const sd=Math.sqrt(values.reduce((sum,value)=>sum+(value-mean)**2,0)/(n-1));
  const half=2.364624251*sd/Math.sqrt(n);
  const display=n=>n.toFixed(2)+'ミリ秒';
  return [['同じ組から引いた差',values.map(value=>value.toFixed(1)).join('、')],
    ['差の平均',display(mean)],['差のばらつき',display(sd)],
    ['平均差につけた幅',display(mean-half)+'から'+display(mean+half)],
    ['帳面の扱い',row.align==='shuffle'?'組を入れ替えたため、この幅は元の計測の比較には使えない':'同じ組を保って比べた']];
}
const interval=measurement('同じ棚で二つの探し方を測った、八組の試しの値があります。二つの時刻の差を組ごとに取り、差の平均と幅を確かめよう。組を入れ替えると、どこが変わるかな。',
  [['rounds','試しの値',{usual:'二つに同じような待ちが入った',noisy:'一方の待ちが大きく変わった'}],
    ['align','組にする方法',{paired:'元の組で比べる',shuffle:'片方の順を逆にする'}]],
  summary,
  [{rounds:'usual',align:'paired'},{rounds:'usual',align:'shuffle'},{rounds:'noisy',align:'paired'}],
  row=>picture('八組それぞれの時間の差',ctx=>{
    ctx.strokeStyle='#48685c';ctx.beginPath();ctx.moveTo(26,111);ctx.lineTo(294,111);ctx.stroke();
    for(const [i,value] of differences(row).entries()){
      const x=32+33*i,height=value*5;
      ctx.fillStyle='#ba8460';ctx.fillRect(x,height>0?111-height:111,17,Math.abs(height));
      ctx.fillStyle='#29483c';ctx.fillText(String(i+1),x+5,140);
    }
  }));
const replay=measurement('試験を続けるときは、同じ組を保ちながら回数を先に決めます。二つの探し方の順を入れ替える場合と、先に使った道具が温まってからいつも二つ目を測る場合も比べよう。',
  [['order','測る順',{fixed:'いつも一覧を先に測る',alternate:'どちらを先にするか交互にする'}],
    ['finish','帳面を閉じるとき',{eight:'決めておいた8組のあと',favorable:'2組目以降、平均差が8ミリ秒に届いたとき'}]],
  row=>{
    const heatShift=row.order==='fixed'?-.6:0;
    const values=differences({rounds:'noisy',align:'paired'});
    let sum=0,n=0;
    for(const value of values){
      sum+=value+heatShift;
      n++;
      if(row.finish==='favorable'&&n>=2&&sum/n>=8)break;
    }
    const mean=sum/n;
    return [['帳面に残った組',n+'組'],['観測した平均差',mean.toFixed(2)+'ミリ秒'],
      ['順の影響',row.order==='fixed'?'いつも同じ探し方が温まった道具を使う':'先と後の両方で試した'],
      ['終える時点',row.finish==='eight'?'決めた回数まで測った':'途中の差を見て回数を変えた']];
  },
  [{order:'fixed',finish:'eight'},{order:'alternate',finish:'eight'},{order:'alternate',finish:'favorable'}]);
const repeat=changingConditions([interval,replay]);

export const workshopSearchTrialsExperiments={
  'workshop-time-the-same-archive-queries-at-two-scales':archive,
  'workshop-estimate-uncertainty-with-a-paired-confidence-interval-for-a-benchmark':repeat,
};
