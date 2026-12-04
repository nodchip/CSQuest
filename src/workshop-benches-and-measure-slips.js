import {darkEvaluate} from './dark-silicon.js';
import {phaseDvfsBest,phaseDvfsCompute} from './dvfs-phases.js';
import {dvfsPoints} from './dvfs-workshop.js';
import {changingConditions,measurement} from './workshop-measurements.js';

const format=value=>Number(value.toFixed(4));
const bundles={exhibit:'先に組んだ束',ready:'値がそろった札を拾う',early:'空いた枠へ先に詰める'};
const orders={parallel:'二つの小計を別々に出す',chain:'前の小計を次の札に渡す'};
const orderJobs={
  parallel:[['A',[],()=>2+3],['B',[],()=>7+4],['C',['A','B'],(a,b)=>a^b]],
  chain:[['A',[],()=>2+3],['B',['A'],a=>a^11],['C',['B'],b=>b+2]],
};
function arrange(job,method,wait,capacity=2){
  const jobs=orderJobs[job];
  const fixed=job==='parallel'?[['A','B'],['C']]:[['A'],['B'],['C']];
  let tick=0;
  const values={}, trace=[];
  const release={A:wait==='delayed'?2:1,B:1,C:1};
  while(trace.length<7 && !Object.hasOwn(values,'C')){
    tick++;
    const depends=([,inputs])=>inputs.every(name=>Object.hasOwn(values,name));
    const current=fixed.find(group=>group.some(name=>!Object.hasOwn(values,name)))??[];
    const available=jobs.filter(([name])=>!Object.hasOwn(values,name));
    const loaded=available.filter(task=>method==='ready'||method==='early'||current.includes(task[0]));
    const ready=loaded.filter(task=>method==='early'||(depends(task)&&release[task[0]]<=tick));
    const chosen=method==='exhibit'&&ready.length!==loaded.length?[]:ready.slice(0,capacity);
    const ran=[];
    for(const task of chosen){
      const [name,inputs,compute]=task;
      if(!depends(task)||release[name]>tick){
        trace.push('第'+tick+'刻 '+name+' の値がそろわない');
        return {trace,value:null,tick};
      }
      ran.push([name,compute(...inputs.map(input=>values[input]))]);
    }
    trace.push('第'+tick+'刻 '+(ran.map(([name])=>name).join('・')||'待つ'));
    for(const [name,value] of ran)values[name]=value;
  }
  return {trace,value:values.C,tick};
}
const orderRun=measurement('作業札A、B、Cを一刻に二枚まで進めます。前の札の値が要るときは、値がそろってから動かそう。',
  [['job','札のつながり',orders],['method','束にする決まり',bundles]],({job,method})=>{
    const result=arrange(job,method,'regular');
    return [['計算台の記録',result.trace.join('／')],['最後の小計',result.value??'出せなかった']];
  },[{job:'parallel',method:'exhibit'},{job:'chain',method:'exhibit'},{job:'chain',method:'early'}]);
const tableWait=measurement('今日は札Aに使う部材が一刻遅れます。束を先にそろえる台と、できる札を一枚ずつ拾える台で、最初に進む仕事を見よう。',
  [['method','作業台',{exhibit:bundles.exhibit,ready:bundles.ready}],['wait','Aの部材',{regular:'初めからある',delayed:'二刻目に届く'}]],({method,wait})=>{
    const result=arrange('parallel',method,wait);
    return [['計算台の記録',result.trace.join('／')],['最後の小計',result.value]];
  },[{method:'exhibit',wait:'delayed'},{method:'ready',wait:'delayed'}]);
const speeds={usual:'ふつうの作業台',special:'支度が要る専用の作業台'};
const amounts={'5':'5個の小口','80':'80個の大口'};
function deliver(size,bench){
  const count=Number(size);
  const result=Array.from({length:count},(_,i)=>i+1).map(value=>value*2);
  const setup=bench==='special'?4:0;
  const work=bench==='special'?count*.1:Math.ceil(count/2);
  const sum=result.reduce((a,b)=>a+b,0);
  return {time:setup+work,setup,work,sum,count};
}
const deliveryCost=measurement('宝石を二つずつ数えます。専用の台へ運ぶ時間はどの包みも4刻。二つの量で、数え終えた個数と支度を含む時間を見よう。',
  [['size','注文',amounts],['bench','使う台',speeds]],({size,bench})=>{
    const result=deliver(size,bench);
    return [['数えた珠',result.sum],['支度と移動',result.setup],['数える時間',result.work],['全部の時間',result.time]];
  },[{size:5,bench:'usual'},{size:5,bench:'special'},{size:80,bench:'usual'},{size:80,bench:'special'}]);
const assignOrders=measurement('小口と大口が一つずつ来ました。順番に片づけると時間は足し算になります。合計15刻までに両方の注文を終えてね。',
  [['small','小口の台',speeds],['large','大口の台',speeds]],({small,large})=>{
    const a=deliver('5',small),b=deliver('80',large),time=a.time+b.time;
    return [['小口を数えた珠',a.sum],['大口を数えた珠',b.sum],['合計の刻',time],['期限',time<=15?'間に合った':'過ぎた']];
  },[{small:'usual',large:'special'}]);

const timings={low:'ゆっくり',mid:'中ほど',high:'速く'};
const voltage=measurement('札を四枚進める時計です。刻む速さと、道具を動かすための力を一緒に変えます。三つの速さで、終わるまでの時間と一秒あたりに使う力を見よう。',
  [['point','時計の速さ',timings]],({point})=>{
    const {v,f}=dvfsPoints[point];
    return [['力の強さ',v],['刻む速さ',f],['動かすのに使う力',format(v*v*f)],['札を進める時間',format(4/f)]];
  },Object.keys(timings).map(point=>({point})));
function dvfsReading(change,calc,wait){
  const trial=phaseDvfsCompute(change,calc,wait);
  return [['札を進める時間',format(trial.calcTime)],['部材を待つ時間',trial.waitTime],['合計時間',format(trial.time)],
    ['時計を変える力',trial.switchEnergy],['使った力の合計',format(trial.energy)],['四秒の期限',trial.feasible?'間に合った':'過ぎた']];
}
const dvfsFields=[['calc','札を進める間',timings],['wait','部材を待つ間',timings]];
const waitingClock=measurement('計算のあと、部材を二秒待ちます。時計を遅くしても部材は二秒で届きます。期限は四秒。切り替えに力が要らない時計で試そう。',
  dvfsFields,({calc,wait})=>dvfsReading('free',calc,wait),[{calc:'low',wait:'low'},{calc:'mid',wait:'low'},{calc:'mid',wait:'mid'}]);
const costlyClock=measurement('今度の時計は速さを変えるだけで0.6の力を使うんだ。同じ四秒を守りながら、待つ間も中ほどにした場合と比べよう。',
  dvfsFields,({calc,wait})=>dvfsReading('costly',calc,wait),[{calc:'mid',wait:'low'},{calc:'mid',wait:'mid'}]);
const usefulClock=measurement('二つの時計それぞれで、四秒までに終わり、使う力がいちばん少ない設定を確かめよう。速さを変えない場合にも部材は届くよ。',
  [['change','速さを変えるとき',{free:'力を使わない時計',costly:'0.6の力を使う時計'}],...dvfsFields],({change,calc,wait})=>{
    const reading=dvfsReading(change,calc,wait);
    const saves=phaseDvfsBest(change).includes(calc+':'+wait);
    return [...reading,['工房の記録',saves?'期限内で力がいちばん少ない':'期限と使った力をもう一度比べよう']];
  },['free','costly'].map(change=>{
    const [calc,wait]=phaseDvfsBest(change)[0].split(':');
    return {change,calc,wait};
  }));

const forgeModes={fast:'いつもの速さ',slow:'力を抑える'};
const counts=Object.fromEntries(Array.from({length:9},(_,count)=>[String(count),count+'台']));
const modesAndCount=[['mode','作業台の速さ',forgeModes],['count','灯す作業台',counts]];
function forgeReading(mode,count,cap){
  const trial=darkEvaluate(mode,Number(count));
  return [['力の合計',format(trial.power10/10)],['進んだ仕事',format(trial.work10/10)],
    ['休んでいる作業台',trial.inactive],['炉の上限',trial.power10<=cap?'収まった':'超えた']];
}
const fullForge=measurement('炉は動いていない台を含め、最初から4の力を使います。今日は16.5まで。いつもの速さで八台、五台と、力を抑えて八台を灯そう。',
  modesAndCount,({mode,count})=>forgeReading(mode,count,165),[{mode:'fast',count:8},{mode:'fast',count:5},{mode:'slow',count:8}]);
const weakForge=measurement('別の炉は13までです。どちらの速さも、力の上限まで台を増やしたときに、仕事がどれだけ進むか比べよう。',
  modesAndCount,({mode,count})=>forgeReading(mode,count,130),[{mode:'fast',count:3},{mode:'fast',count:4},{mode:'slow',count:6},{mode:'slow',count:7}]);
const unevenOrders=measurement('次の札ができるまで待つ注文では、一度に働ける台が三つまでです。五台すべてを灯しても、進む仕事は増えるかな。',
  [...modesAndCount,['orders','注文の流れ',{separate:'各台で別の仕事',linked:'同時に三つまで'}]],({mode,count,orders})=>{
    const working=Math.min(Number(count),orders==='linked'?3:8);
    return [...forgeReading(mode,count,165).filter(([label])=>label!=='進んだ仕事'),['仕事ができた台',working],
      ['進んだ仕事',darkEvaluate(mode,working).work10/10],['灯したまま手が空いた台',Number(count)-working]];
  },[{mode:'fast',count:5,orders:'separate'},{mode:'fast',count:5,orders:'linked'},{mode:'fast',count:3,orders:'linked'}]);
const forgeLong=measurement('長く火を使う炉は、炉が温まると上限が16.5から13に下がることがあります。五台を灯したままの場合と、力を抑えて六台に組み替えた場合を試そう。',
  [...modesAndCount,['time','炉を動かした時間',{start:'灯したばかり',long:'炉が温まったあと'}]],({mode,count,time})=>
    forgeReading(mode,count,time==='start'?165:130),
  [{mode:'fast',count:5,time:'start'},{mode:'fast',count:5,time:'long'},{mode:'slow',count:6,time:'long'}]);

const numberSlips={wide:'幅の広い札',narrow:'幅の細い札'};
function compareSlips(key){
  const left=[14,-2,113,0],right=[-8,6,3,19];
  const raw=Float32Array.from([...left,...right]);
  const entry=key==='wide'?raw:Int8Array.from(raw);
  const written=left.map((_,i)=>entry[i]+entry[i+left.length]);
  const errors=written.filter((value,i)=>value!==left[i]+right[i]).length;
  return [['箱に入れた印の数',entry.byteLength],['出来上がった札',written.join('、')],['広い札で出した答えとの違い',errors+'件']];
}
const sameFigures=measurement('二組の整数を足して四枚の札を作ります。箱に入れる札の幅を替えたとき、印の数と足し算の結果を両方照合しよう。',
  [['format','箱へ入れる札',numberSlips]],({format})=>compareSlips(format),[{format:'wide'},{format:'narrow'}]);
const watchRows={
  one:{wide:[.176128,106.14,27.716],narrow:[.040960,64.19,13.264]},
  two:{wide:[.176128,105.49,28.298],narrow:[.040960,62.18,12.886]},
};
const repetitions={one:'一回目の帳面',two:'二回目の帳面'};
const benchLog=measurement('別の工房が同じ数の足し算を何度も試した帳面です。一仕事にかかる時間と、工房の道具が使った力を別々に見てね。手元の道具を動かすときの参考にしてね。',
  [['test','見る帳面',repetitions],['format','箱へ入れる札',numberSlips]],({test,format})=>{
    const [time,power]=watchRows[test][format];
    const marks=format==='wide'?64:16;
    return [['帳面にある入力の大きさ',marks+'目盛り'],['一仕事にかかった時間の中央値',time],['道具が使った一秒あたりの力の平均',power]];
  },['one','two'].flatMap(test=>['wide','narrow'].map(format=>({test,format}))));
const totalEnergy=measurement('帳面には、道具を動かした区間全体から求めた一仕事分もあります。二回の帳面で、広い札と細い札を比べると、細い札はどのくらいの力を使ったかな。',
  [['test','見る帳面',repetitions]],({test})=>{
    const wide=watchRows[test].wide[2],narrow=watchRows[test].narrow[2];
    return [['広い札、一仕事分の見積もり',wide],['細い札、一仕事分の見積もり',narrow],['広い札に対する細い札の割合',format(narrow/wide*100)+'%']];
  },Object.keys(repetitions).map(test=>({test})));
const roundSlips=measurement('細い札には、−128から127までの目盛りしか入りません。細かい目盛りと広くとどく目盛りで、0.12と2.7を読んだときに何が変わるかな。',
  [['scale','一目盛りの大きさ',{'0.01':'0.01ずつ','0.025':'0.025ずつ'}],['value','書く数',{'0.12':'0.12','2.7':'2.7'}]],({scale,value})=>{
    const tick=Number(scale),sample=Number(value),rounded=Math.round(sample/tick);
    const pinned=Math.max(-128,Math.min(127,rounded));
    const read=Number((pinned*tick).toFixed(5));
    return [['札に書いた目盛り',pinned],['札を読み直した数',read],['読み直した値の差',format(read-sample)],['目盛りの端',rounded===pinned?'範囲に収まった':'端までしか書けなかった']];
  },['0.01','0.025'].flatMap(scale=>['0.12','2.7'].map(value=>({scale,value}))));

export const workshopBenchesAndMeasureSlips={
  'workshop-choose-a-bench-for-each-kind-of-order':changingConditions([orderRun,tableWait,deliveryCost,assignOrders]),
  'workshop-turn-the-clock-to-match-the-work':changingConditions([voltage,waitingClock,costlyClock,usefulClock]),
  'workshop-light-only-the-cores-the-forge-can-feed':changingConditions([fullForge,weakForge,unevenOrders,forgeLong]),
  'workshop-compare-wide-and-narrow-number-slips':changingConditions([sameFigures,benchLog,totalEnergy,roundSlips]),
};
