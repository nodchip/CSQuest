import {changingConditions,measurement} from './workshop-measurements.js';
import {workshopCanvasPicture as picture} from './workshop-observation-charts-experiments.js';

function packing(n,fee=0){
  let capacity=1,balance=0;
  const record=[];
  for(let index=0;index<n;index++){
    const moved=index===capacity?index:0;
    if(moved)capacity*=2;
    balance+=fee-moved-1;
    record.push({capacity,moved,balance});
  }
  return record;
}
const item=['n','入れる品の数',{4:'4個',5:'5個',9:'9個'}];
const moving=measurement('品が一つ入る箱から始めます。いっぱいになると倍の大きさの箱を用意して、すでに入った品をすべて移します。続けて品を入れ、最後の一個で何回かかるか見てね。',
  [item],
  row=>{
    const {capacity,moved}=packing(Number(row.n)).at(-1);
    return [['最後の一個を入れた箱',capacity+'個入る箱'],['最後に移した品',moved+'個'],['最後の一個を入れる手間',(moved+1)+'回']];
  },
  [{n:4},{n:5},{n:9}],
  row=>picture('最後の一個を入れ終えた箱と品',ctx=>{
    const n=Number(row.n),{capacity,moved}=packing(n).at(-1);
    for(let i=0;i<capacity;i++){
      const x=31+i%8*32,y=34+Math.floor(i/8)*39;
      ctx.fillStyle=i<n?(i===n-1?'#d39a5e':'#a9c9b5'):'#e8e3d7';
      ctx.fillRect(x,y,26,30);
    }
    ctx.fillStyle='#274337';ctx.fillText('前の箱から移した品 '+moved+'個',31,139);
  }));
const counts=['n','初めの一個から入れる品',{8:'8個',9:'9個',16:'16個'}];
const whole=measurement('初めの一個から順に入れて、移した品の数を全部足します。箱が大きくなった回の手間と、全体の手間を比べよう。',
  [counts],
  row=>{
    const n=Number(row.n),record=packing(n),moved=record.reduce((sum,entry)=>sum+entry.moved,0);
    return [['移した品の合計',moved+'個'],['置く仕事も含めた合計',(moved+n)+'回'],
      ['一回で一番手間がかかったとき',(Math.max(...record.map(entry=>entry.moved))+1)+'回']];
  },
  [{n:8},{n:9},{n:16}]);
const account=measurement('一個を入れるたびに作業札を預かります。置くにも移すにも一枚が必要です。預かる枚数を変え、品を移す回まで手元の札が足りるか試そう。',
  [counts,['fee','一個を入れるたびに預かる札',{2:'2枚',3:'3枚'}]],
  row=>{
    const record=packing(Number(row.n),Number(row.fee));
    const shortage=record.findIndex(entry=>entry.balance<0);
    const balance=record.at(-1).balance;
    return [['最後の作業札',balance<0?(-balance)+'枚足りない':balance+'枚残った'],
      ['途中で札が足りるか',shortage<0?'足りた':(shortage+1)+'個目で足りなくなった'],
      ['最後の一個に使った札',(record.at(-1).moved+1)+'枚']];
  },
  [{n:8,fee:2},{n:9,fee:2},{n:9,fee:3},{n:16,fee:3}]);
const crates=changingConditions([moving,whole,account]);

const bands={even:'0101',odd:'0100',long:'01010011'};
const parity=measurement('帯を左から読み、赤を見るたびに「偶」と「奇」を入れ替えます。赤が偶数の帯と奇数の帯で、最後の表示がどう変わるか比べよう。',
  [['band','調べる帯',{even:'青赤青赤',odd:'青赤青青',long:'青赤青赤青青赤赤'}]],
  row=>{
    const band=bands[row.band];
    const trace=['偶'];
    let odd=false;
    for(const color of band){
      if(color==='1')odd=!odd;
      trace.push(odd?'奇':'偶');
    }
    return [['読んだときの印',trace.join(' → ')],['端を読むまでの合計',(band.length+1)+'歩'],['赤の印',odd?'奇数':'偶数']];
  },
  [{band:'even'},{band:'odd'},{band:'long'}],
  row=>picture('選んだ帯と、一つずつ読む印',ctx=>{
    for(const [i,color] of [...bands[row.band]].entries()){
      const x=28+34*i;
      ctx.fillStyle=color==='1'?'#d49176':'#8ab5ce';ctx.fillRect(x,57,27,37);
      ctx.fillStyle='#29483c';ctx.fillText(color==='1'?'赤':'青',x+5,79);
    }
    ctx.fillText('端まで一歩ずつ読む',29,145);
  }));
const branches=measurement('交差点で左か右へ進みます。二回曲がると四つの行き先があります。探していた箱は右へ二回曲がった所にあります。一つの道順で歩く回数と、全部の道順を試す回数を比べよう。',
  [['route','調べる道順',{left:'左・左',right:'右・右',all:'四通りをすべて回る'}]],
  row=>{
    const trails=row.route==='all'?['左左','左右','右左','右右']:[row.route==='left'?'左左':'右右'];
    const steps=trails.map(trail=>trail.length+1);
    return [['一つの道順の最長',(Math.max(...steps))+'歩'],['調べた道順',trails.length+'通り'],
      ['合わせて',steps.reduce((a,b)=>a+b,0)+'歩'],['荷箱',trails.includes('右右')?'着いた道にあった':'調べた道にはなかった']];
  },
  [{route:'left'},{route:'right'},{route:'all'}]);
const lengths=['n','最初に受け取った印',{2:'2個',3:'3個',4:'4個'}];
const families=measurement('受け取った印の数を自分自身と掛け合わせた回数だけ、道が枝分かれします。一本の道を歩き切る歩数と、全部の道を順にたどる歩数を比べよう。',
  [lengths],
  row=>{
    const n=Number(row.n),turns=n*n,options=2**turns;
    return [['道順一つの歩数',(turns+1)+'歩'],['道順の数',options+'通り'],['全部を順に歩くと',options*(turns+1)+'歩']];
  },
  [{n:2},{n:3},{n:4}]);
const machines=changingConditions([parity,branches,families]);

export const workshopCratesAndMachineExperiments={
  'workshop-save-effort-for-the-next-larger-packing-crate':crates,
  'workshop-count-transitions-per-path-before-counting-all-paths':machines,
};
