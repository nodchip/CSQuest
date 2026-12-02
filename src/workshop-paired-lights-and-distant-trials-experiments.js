import {playEvents} from './workshop-measurements.js';
import {runQubit} from './qubit.js';
import {workshopCanvasPicture} from './workshop-observation-charts-experiments.js';

const symbols=['00','01','10','11'];
const percent=value=>Number((100*value).toFixed(3))+'％';
const gateNames={split:'分かれ道の札',link:'連れ立つ札'};
function weights(gates){
  return gates.reduce(([a,b,c,d],gate)=>gate==='split'?
    [a+c,b+d,a-c,b-d].map(value=>value*Math.SQRT1_2):[a,b,d,c],[1,0,0,0]).map(value=>value*value);
}
function countReadings(distribution,size){
  let seed=71;
  const counts=distribution.map(()=>0);
  for(let i=0;i<size;i++){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    let draw=seed/2**32;
    for(const [index,probability] of distribution.entries()){
      draw-=probability;
      if(draw<0){counts[index]++;break;}
    }
  }
  return counts;
}
const paired={
  prompt:'二つの灯りは、どちらも暗いところから始めます。「分かれ道の札」は左の灯りに使います。「連れ立つ札」は、左が点く組でだけ右を反対にします。一枚で試し、二枚の順を入れ替えて測ろう。',
  controls:{split:'分かれ道の札を最後に置く',link:'連れ立つ札を最後に置く',clear:'札を外して初めの灯りに戻す',
    sample:'同じ札の順で十二回測る'},
  start:()=>({gates:[],counts:null,note:''}),
  send(state,action){
    if(action==='clear')return {...paired.start(),note:'札を外して、二つの灯りを初めに戻した。'};
    if(action==='sample')return {...state,counts:countReadings(weights(state.gates),12),note:'同じ順で十二回測って、出た組を控えた。'};
    if(state.gates.length===2)return {...state,note:'順を替える前に、並べた札を外そう。'};
    return {gates:[...state.gates,action],counts:null,note:'札を置いた。'};
  },
  read({gates,counts,note}){
    const rows=[['札の順',gates.map(gate=>gateNames[gate]).join(' → ')||'まだ置いていない']];
    if(counts){
      const distribution=weights(gates);
      for(const [index,symbol] of symbols.entries())rows.push([symbol,percent(distribution[index])+'／十二回のうち'+counts[index]+'回']);
    }
    return [...rows,['したこと',note]];
  },
  draw({counts}){
    if(!counts)return;
    return workshopCanvasPicture('十二回のうちに出た灯りの組',ctx=>{
      ctx.fillStyle='#30291d';ctx.fillText('十二回のうち',20,32);
      for(const [i,number] of counts.entries()){
        const x=55+i*62;
        ctx.fillStyle='#315a50';ctx.fillRect(x,124-number*6,25,number*6);
        ctx.fillStyle='#30291d';ctx.fillText(symbols[i]+'：'+number,x-7,150);
      }
    });
  },
  checks:{
    '分かれ道の札だけを置いたときの組を記す':s=>s.counts&&s.gates.join(',')==='split',
    '分かれ道から連れ立つ札を通したときの組を記す':s=>s.counts&&s.gates.join(',')==='split,link',
    '連れ立つ札から分かれ道を通したときの組を記す':s=>s.counts&&s.gates.join(',')==='link,split',
  },
};
const between={
  prompt:'今度は灯り一つに、分かれ道の札を二度使います。途中を記録せず最後だけ読む場合と、最初の札のあとにも状態を読む場合を比べよう。',
  controls:{final:'最後だけ読む',middle:'一枚目のあとと最後に読む',sample:'札を二度使って結果を調べる'},
  start:()=>({middle:false,values:null,note:''}),
  send(state,action){
    if(action==='sample'){
      const [dark,,light]=runQubit(state.middle?'measure':'identity')[2];
      return {...state,values:[dark,light],note:'最後に出る印の見込みを調べた。'};
    }
    return {middle:action==='middle',values:null,note:'読み取る時点を替えた。'};
  },
  read:({middle,values,note})=>[['読み取る時点',middle?'一枚目のあとと最後':'最後だけ'],
    ['最後に出る印',values?'0が'+percent(values[0])+'、1が'+percent(values[1]):'まだ調べていない'],['したこと',note]],
  checks:{
    '最後だけ読むと0に戻ることを記す':s=>!s.middle&&s.values!==null,
    '途中でも読むと二つの目盛りが出ることを記す':s=>s.middle&&s.values!==null,
  },
};

const queueStart=()=>({phase:null,number:null,report:null,confirmed:null,note:''});
const queue={
  prompt:'千回の試験を遠くの学院へ頼み、受付番号を受け取ります。返事を待つ間に同じ受付番号で進み具合を確かめ、試験が終わってから結果の札を受け取ろう。',
  controls:{send:'試験を頼み受付番号を受け取る',check:'同じ番号で進み具合を確認する',
    wait:'学院の仕事が進むまで待つ',read:'結果の札を受け取る'},
  start:queueStart,
  send(state,action){
    if(action==='send')return {...queueStart(),phase:'queued',number:(state.number??40)+1,note:'受付番号を受け取った。'};
    const {phase,number}=state;
    if(!phase)return {...state,note:'先に学院へ試験を頼もう。'};
    if(action==='wait'){
      const next={queued:'running',running:'done',done:'done'}[phase];
      return {...state,phase:next,confirmed:null,note:'学院の仕事が進んだ。'};
    }
    if(action==='check')return {...state,confirmed:phase,note:number+'番の進み具合を聞いた。'};
    if(phase!=='done')return {...state,note:'試験がまだ終わっていない。結果は受け取れない。'};
    return {...state,report:{number,total:1000},note:number+'番の千回分の結果を受け取った。'};
  },
  read({number,confirmed,report,note}){
    const states={queued:'順番待ち',running:'試験中',done:'完了'};
    return [['受付番号',number??'まだない'],['確認した進み具合',states[confirmed]??'まだ聞いていない'],
      ['結果の札',report?report.number+'番／'+report.total+'回':'まだ受け取っていない'],['したこと',note]];
  },
  checks:{
    '同じ受付番号で順番待ちを確かめて記す':s=>s.confirmed==='queued',
    '同じ受付番号で試験中を確かめて記す':s=>s.confirmed==='running',
    '完了した受付番号の結果を受け取って記す':s=>s.report!==null&&s.confirmed==='done',
  },
};

const sampleReports={correct:{number:41,counts:[493,507]},previous:{number:40,counts:[490,510]},partial:{number:41,counts:[493,497]}};
const audit={
  prompt:'今度は、前に頼んだ受付番号41の試験です。届いた控えを受付番号と、頼んだ千回に照らします。古い控えや回数が足りない控えも確かめ、合う控えだけを残そう。',
  controls:{previous:'一つ前の番号の控えを読む',partial:'回数が足りない控えを読む',correct:'受け取った千回の控えを読む',
    check:'受付番号と合計を照合する',keep:'見込みと測った回数を分けて残す'},
  start:()=>({report:null,result:null,saved:false,note:''}),
  send(state,action){
    if(Object.hasOwn(sampleReports,action))return {report:sampleReports[action],result:null,saved:false,note:'別の控えを机に置いた。'};
    const {report,result}=state;
    if(action==='keep')return result==='ok'?{...state,saved:true,note:'半々の見込みと、測った493回・507回を分けて残した。'}:
      {...state,note:'受付番号と合計を確かめてから残そう。'};
    if(!report)return {...state,note:'先に控えを置こう。'};
    if(report.number!==41)return {...state,result:'id',note:'受付番号が違うので、この控えは使えない。'};
    if(report.counts.reduce((sum,n)=>sum+n,0)!==1000)return {...state,result:'count',note:'足すと千回にならないので、学院へ確かめる。'};
    return {...state,result:'ok',note:'受付番号が合い、合計は千回だった。'};
  },
  read:({report,saved,note})=>[['控えの番号',report?.number??'まだない'],['00と11が出た回数',report?report.counts.join('・'):'まだない'],
    ['残した条件',saved?'学院の試し台／41番／千回／見込みは半々':'まだ残していない'],['したこと',note]],
  checks:{
    '番号が違う控えを退けたことを記す':s=>s.result==='id',
    '千回に足りない控えを退けたことを記す':s=>s.result==='count',
    '条件と実際に出た回数を残したことを記す':s=>s.saved,
  },
};

export const workshopPairedLightsAndDistantTrialsExperiments={
  'workshop-combine-hadamard-and-controlled-not-in-a-small-quantum-simulation':playEvents([paired,between]),
  'workshop-follow-a-quantum-experiment-job-and-check-the-measurement-report':playEvents([queue,audit]),
};
