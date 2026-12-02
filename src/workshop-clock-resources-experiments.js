import {changingConditions,measurement} from './workshop-measurements.js';
import {workshopCanvasPicture as picture} from './workshop-observation-charts-experiments.js';

const tasks={
  stop:{name:'模型の車輪を止める',duration:2,color:'#9e6041'},
  heat:{name:'新しい温度を知らせる',duration:3,color:'#4b7263'},
  ledger:{name:'点検の記録をまとめる',duration:5,color:'#8b754b'},
};
const order={
  stop:['stop','heat','ledger'],
  heat:['heat','stop','ledger'],
  ledger:['ledger','stop','heat'],
};
function work(row){
  let elapsed=0;
  return order[row.first].map(key=>{
    const start=elapsed;
    elapsed+=tasks[key].duration;
    const outcome=key==='stop'?(elapsed<=4?'間に合った':'止める時刻を過ぎた'):
      key==='heat'?(elapsed<=6?'新しい温度を知らせた':'知らせが遅れた'):'記録をまとめた';
    return {key,start,elapsed,outcome};
  });
}
const deadline=measurement('仕事の札が同時に三枚届きました。一度に一つずつ片づけます。車輪は4拍以内に止め、新しい温度は6拍以内に知らせます。点検の記録はあとから読めます。どの札を先に取るか試そう。',
  [['first','最初に取りかかる仕事',{stop:'車輪を止める',heat:'温度を知らせる',ledger:'点検をまとめる'}]],
  row=>work(row).map(({key,elapsed,outcome})=>[tasks[key].name,elapsed+'拍。'+outcome]),
  [{first:'stop'},{first:'heat'},{first:'ledger'}],
  row=>picture('三つの仕事にかかった時間と、二つの締切',ctx=>{
    const x=t=>40+t*24;
    for(const {key,start,elapsed} of work(row)){
      const {name,color}=tasks[key];
      ctx.fillStyle=color;
      ctx.fillRect(x(start),56,x(elapsed)-x(start)-2,44);
      ctx.fillStyle='#fff';
      ctx.fillText(name,x(start)+3,81,x(elapsed)-x(start)-7);
    }
    for(const [time,label,height] of [[4,'停止の締切',22],[6,'温度の目安',42]]){
      ctx.strokeStyle='#26483d';
      ctx.beginPath();ctx.moveTo(x(time),height+5);ctx.lineTo(x(time),127);ctx.stroke();
      ctx.fillStyle='#26483d';
      ctx.fillText(label,x(time)-23,height);
    }
    ctx.fillText('0拍',40,147);
    ctx.fillText('10拍',249,147);
  }));
const places={bench:{name:'工房の机',slots:8,energy:6,time:2},
  clock:{name:'小さな時計',slots:4,energy:3,time:4}};
const tools={full:{name:'点検の控えも温度も残す',slots:6,energy:4,time:3},
  simple:{name:'温度だけを見直す',slots:4,energy:2,time:1}};
const moveWorks=measurement('机で動いた温度の仕掛けを、小さな時計に移します。時計に入る大きさか、灯り石が持つか、温度を出すまでの時間を試そう。測る札を外したときは時計が何を知らせるかな。',
  [['place','動かす場所',{bench:places.bench.name,clock:places.clock.name}],
    ['tool','仕事のまとめ方',{full:tools.full.name,simple:tools.simple.name}],
    ['reading','測る札',{valid:'札が届く',missing:'札を外す'}]],
  row=>{
    const place=places[row.place],tool=tools[row.tool];
    const fits=tool.slots<=place.slots&&tool.energy<=place.energy;
    const elapsed=place.time+tool.time;
    const notice=!fits?'仕掛けが収まらない':row.reading==='missing'?'温度を読めないと知らせた':
      elapsed<=6?'新しい温度を知らせた':'温度の知らせが遅れた';
    return [['場所',tool.slots+' / '+place.slots+'枠'],['灯り石の力',tool.energy+' / '+place.energy+'目盛り'],
      ['知らせが出るまで',fits?elapsed+'拍':'試せなかった'],['時計の知らせ',notice]];
  },
  [{place:'bench',tool:'full',reading:'valid'},{place:'clock',tool:'full',reading:'valid'},
    {place:'clock',tool:'simple',reading:'valid'},{place:'clock',tool:'simple',reading:'missing'}]);
const timing=changingConditions([deadline,moveWorks]);

const capacity=2048;
const reserves=[['今の状態の控え',256,'#829c86'],['計算の途中で使う場所',512,'#8d7c61']];
const counts=['samples','一つの箱に入れる札',{32:'32枚',64:'64枚',512:'512枚'}];
function store(row){
  const box=Number(row.samples)*2;
  const bins=[[row.boxes==='one'?'一つの箱':'一つ目の箱',box,'#547e76']];
  if(row.boxes!=='one')bins.push(['二つ目の箱',box,'#9bb4a2']);
  bins.push(...reserves);
  const used=bins.reduce((sum,[,size])=>sum+size,0);
  return {bins,used,spare:capacity-used};
}
const reserve=measurement('測った札は1枚につき2枠を使います。箱は交互に、札を受け取る役と中身を調べる役を担います。仕掛けの控えと計算の置き場も合わせて、棚の2,048枠に何が収まるか試そう。',
  [counts,['boxes','用意する箱',{two:'二つ',one:'一つ'}]],
  row=>{
    const {bins,used,spare}=store(row);
    return [...bins.map(([label,size])=>[label,size+'枠']),['使う場所',used+'枠'],['棚',spare<0?(-spare)+'枠足りない':spare+'枠空く'],
      ['作業',row.boxes==='one'?'調べる間は同じ箱へ次の札を入れられない':'一方を調べる間に、もう一方が札を受け取れる']];
  },
  [{samples:64,boxes:'two'},{samples:64,boxes:'one'},{samples:512,boxes:'two'}],
  row=>picture('棚の中を箱、控え、計算の置き場に分けた図',ctx=>{
    const {bins,used,spare}=store(row);
    const span=272/Math.max(used,capacity);
    let x=24;
    for(const [label,size,color] of bins){
      ctx.fillStyle=color;
      ctx.fillRect(x,43,size*span-1,47);
      ctx.fillStyle='#244138';
      ctx.fillText(label,x+2,108,size*span-4);
      x+=size*span;
    }
    ctx.strokeStyle='#244138';
    ctx.strokeRect(24,39,capacity*span,55);
    ctx.fillStyle='#244138';
    ctx.fillText(spare<0?(-spare)+'枠足りない':spare+'枠空く',96,145);
  }));
const sample=measurement('箱は二つ使います。箱が満ちたら中の札をまとめ、知らせを出します。64枚以上を一度に調べ、16拍以内に知らせを出せる組み合わせを探そう。札を集める速さも変えてね。',
  [counts,['rate','1拍に届く札',{4:'4枚',8:'8枚'}]],
  row=>{
    const {spare}=store(row);
    const count=Number(row.samples);
    const fill=Math.ceil(count/Number(row.rate));
    const sorting=2+Math.ceil(count/16);
    const fits=spare>=0;
    const notice=!fits?'棚に収まらない':count<64?'一度に調べる札が足りない':
      fill+sorting>16?'知らせが遅れた':'必要な札を調べて間に合った';
    return [['一度に調べる札',count+'枚'],['箱が満ちるまで',fits?fill+'拍':'試せなかった'],
      ['調べて知らせるまで',fits?(fill+sorting)+'拍':'試せなかった'],['知らせ',notice]];
  },
  [{samples:64,rate:4},{samples:64,rate:8},{samples:32,rate:8},{samples:512,rate:8}]);
const storage=changingConditions([reserve,sample]);

export const workshopClockResourcesExperiments={
  'workshop-distinguish-embedded-tasks-by-purpose-resource-budget-and-deadline':timing,
  'workshop-fit-two-sampling-buffers-and-stack-headroom-into-a-small-controller':storage,
};
