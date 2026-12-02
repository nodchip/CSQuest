import {changingConditions,measurement} from './workshop-measurements.js';
import {workshopCanvasPicture as picture} from './workshop-observation-charts-experiments.js';

const timings={first:[80,15,5],second:[15,80,5],third:[15,5,80]};
const shops={first:'印を数える工房',second:'札を運ぶ工房',third:'返事を受ける工房'};
const parts={count:'印を数える',carry:'まとめて札を運ぶ',wait:'最初の返事を待つ'};
const colors=['#507d70','#ab7554','#83744e'];
function segments(row){
  return timings[row.shop].map((time,i)=>time/(Object.keys(parts)[i]===row.step?2:1));
}
const quicker=measurement('三つの工房では、印を数えて、札を運び、最初の返事を待つ仕事に合計100ミリ秒かかります。一つの仕事を半分の時間で済むようにして、どこを早めると全体が一番早くなるか比べよう。',
  [['shop','試す工房',shops],['step','半分の時間にする仕事',{none:'どれもそのまま',...parts}]],
  row=>{
    const time=segments(row);
    return [...Object.values(parts).map((label,i)=>[label,time[i]+'ミリ秒']),
      ['すべて終わるまで',time.reduce((a,b)=>a+b,0)+'ミリ秒']];
  },
  [{shop:'first',step:'none'},{shop:'first',step:'count'},{shop:'second',step:'count'},{shop:'second',step:'carry'},
    {shop:'third',step:'carry'},{shop:'third',step:'wait'}],
  row=>picture('仕事ごとにかかった時間',ctx=>{
    let x=25;
    for(const [i,time] of segments(row).entries()){
      const width=time*2.7;
      ctx.fillStyle=colors[i];ctx.fillRect(x,62,width,29);
      x+=width;
    }
    ctx.fillStyle='#29483c';
    ctx.fillText(shops[row.shop],25,38);
    ctx.fillText('数える → 運ぶ → 待つ',25,136);
  }));
const diagnose=measurement('一度に運ぶ札の数を変えます。札が少なくても最初の返事は同じ時間だけ待ちます。枚数と、それぞれの仕事にかかる時間を比べよう。別の札なら、数える仕事と運ぶ仕事を同時にできる場合もあります。',
  [['load','運ぶ札',{low:'20枚',high:'80枚'}],['arrange','札の仕事',{serial:'順に進める',overlap:'別の札で数える仕事と運ぶ仕事を重ねる'}]],
  row=>{
    const cards=row.load==='low'?20:80;
    const count=30,carry=cards/2,wait=15;
    const overall=wait+(row.arrange==='overlap'?Math.max(count,carry):count+carry);
    return [['印を数える',count+'ミリ秒'],['札を運ぶ',carry+'ミリ秒'],['最初の返事',wait+'ミリ秒'],
      ['すべて終わるまで',overall+'ミリ秒']];
  },
  [{load:'low',arrange:'serial'},{load:'high',arrange:'serial'},{load:'high',arrange:'overlap'}]);
const workshop=changingConditions([quicker,diagnose]);

function serve(row){
  const away=row.public==='separate'?60:0;
  let queued=0;
  return Array.from({length:4},(_,minute)=>{
    const clerks=row.staff==='ready'||(row.staff==='delayed'&&minute>=2)?3:1;
    const capacity=Math.min(clerks*100,240);
    const gateServed=Math.min(queued+250-away,capacity);
    queued+=250-away-gateServed;
    return {clerks,served:gateServed+away,queued};
  });
}
const rush=measurement('祭りの港に毎分250件の用事が来ます。門は毎分240件、受付は一つにつき毎分100件まで。受付を増やす時刻を変え、用事が通った数と待つ数を調べよう。公開の便り60件だけ、別の掲示板へ案内できます。',
  [['staff','受付を増やすとき',{delayed:'2分たってから三つ',ready:'初めから三つ',one:'受付は一つのまま'}],
    ['public','公開の便りを受け取る場所',{gate:'同じ門を通る',separate:'別の掲示板を使う'}]],
  row=>serve(row).map(({clerks,served,queued},i)=>[(i+1)+'分目','受付'+clerks+'つ、済んだ用事'+served+'件、待つ用事'+queued+'件']),
  [{staff:'one',public:'gate'},{staff:'ready',public:'gate'},{staff:'delayed',public:'gate'},
    {staff:'delayed',public:'separate'},{staff:'ready',public:'separate'}],
  row=>picture('四分間の待ち件数',ctx=>{
    for(const [i,{queued}] of serve(row).entries()){
      const x=33+i*66,height=queued/600*82;
      ctx.fillStyle='#ac7656';ctx.fillRect(x,114-height,39,height);
      ctx.fillStyle='#29483c';ctx.fillText(String(queued),x,103-height);
      ctx.fillText((i+1)+'分目',x,139);
    }
  }));
const cost=measurement('祭りの二時間にかかる札を数えます。受付一つは一時間で2枚。最初からある受付一つは二時間動き、追加の受付は必要な間だけ動きます。記録を残す札と、便りを届ける札も合わせて比べよう。',
  [['staff','追加の受付',{short:'二つを30分',long:'二つを2時間',none:'追加なし'}],
    ['public','便りの配り方',{separate:'別の掲示板を使う',gate:'同じ門を通る'}]],
  row=>{
    const base=4;
    const added={short:2,long:8,none:0}[row.staff];
    const delivery=row.public==='separate'?3:0;
    return [['初めからある受付',base+'枚'],['追加の受付',added+'枚'],['記録を残す分','2枚'],
      ['別の掲示板に配る分',delivery+'枚'],['合わせて',base+added+2+delivery+'枚']];
  },
  [{staff:'short',public:'separate'},{staff:'long',public:'separate'},{staff:'none',public:'gate'}]);
const harbor=changingConditions([rush,cost]);

export const workshopFlowCapacityExperiments={
  'workshop-identify-compute-bandwidth-and-latency-bottlenecks-from-timing-components':workshop,
  'workshop-estimate-hosting-capacity-bottlenecks-and-cost-for-a-ferry-rush':harbor,
};
