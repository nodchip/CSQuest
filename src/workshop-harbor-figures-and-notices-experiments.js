import {changingConditions,measurement,playEvents} from './workshop-measurements.js';
import {workshopCanvasPicture} from './workshop-observation-charts-experiments.js';
import {harborDelayValues} from './workshop-switch-between-delay-counts-and-rates-to-explore-a-harbor-dataset.js';

const modes={count:'遅れた便の数',rate:'全便に占める遅れの割合'};
const unit=mode=>mode==='rate'?'％':'便';
const largest=values=>values.reduce((best,row)=>row.value>best.value?row:best);
function bars(mode){
  const values=harborDelayValues(mode), max=largest(values).value;
  return workshopCanvasPicture(modes[mode]+'の棒図',ctx=>{
    ctx.fillStyle='#30291d';
    ctx.fillText('0'+unit(mode),35,154);
    ctx.fillText(max+unit(mode),243,154);
    ctx.strokeStyle='#73674f';
    ctx.beginPath();ctx.moveTo(40,22);ctx.lineTo(40,134);ctx.lineTo(260,134);ctx.stroke();
    for(const [i,{port,value}] of values.entries()){
      const y=31+i*34,width=220*value/max;
      ctx.fillStyle='#315a50';ctx.fillRect(40,y,width,17);
      ctx.fillStyle='#30291d';ctx.fillText(port,15,y+14);ctx.fillText(value+unit(mode),46+width,y+14);
    }
  });
}
const displays=measurement('港の係が、東・西・南の控えを持ってきました。遅れた便そのものを数えたときと、すべての便に占める割合を出したときで、どの港が一番か見比べよう。',
  [['mode','棒図と表に載せる値',modes]],
  ({mode})=>{
    const values=harborDelayValues(mode), top=largest(values), suffix=unit(mode);
    return [...values.map(({port,sailings,delays,value})=>[port+'の港','全'+sailings+'便のうち'+delays+'便が遅れた。表示は'+value+suffix]),
      ['一番大きな値',top.port+'の'+top.value+suffix],['棒の範囲','0'+suffix+'から'+top.value+suffix]];
  },
  [{mode:'count'},{mode:'rate'}],({mode})=>bars(mode));

const preview=measurement('港に貼る下書きでは、棒図、目盛りの札、表を別々に替えられます。割合の棒に、便数の札や表が残った場合を試し、三つをそろえて貼れる状態にしよう。',
  [['bars','棒図',modes],['scale','目盛りの札',{count:'便',rate:'％'}],['table','表に載せる値',modes]],
  ({bars:mode,scale,table})=>{
    const graph=largest(harborDelayValues(mode)), ledger=largest(harborDelayValues(table));
    return [['棒図が示す一番大きな値',graph.port+'の'+graph.value+unit(mode)],
      ['表に出る一番大きな値',ledger.port+'の'+ledger.value+unit(table)],
      ['貼り出しの確認',mode!==scale?'棒と目盛りの単位が違う':mode!==table?'棒と表が別の数え方になっている':'棒・目盛り・表がそろった']];
  },
  [{bars:'rate',scale:'count',table:'count'},{bars:'rate',scale:'rate',table:'count'},{bars:'rate',scale:'rate',table:'rate'}]);

const logbook={
  july:{sailings:100,late:20,missingDays:0},
  august:{sailings:50,late:10,missingDays:1},
};
const rate=({sailings,late})=>100*late/sailings;
const compare={
  prompt:'港の記録係が、七月と八月の写しを貸してくれました。便の数、割合、控えのない日を順に調べ、二つの月から何が分かるか確かめよう。',
  controls:{count:'遅れた便の数を比べる',rate:'全便に占める割合を計算する',check:'記録がある日を確かめる'},
  start:()=>({view:null,note:''}),
  send:(state,view)=>({...state,view,note:'見る項目を替えた。'}),
  read({view}){
    const {july,august}=logbook;
    if(view==='count')return [['七月の遅れ',july.late+'便'],['八月の遅れ',august.late+'便']];
    if(view==='rate')return [['七月の記録',july.late+'/'+july.sailings+'便で'+rate(july)+'％'],['八月の記録',august.late+'/'+august.sailings+'便で'+rate(august)+'％']];
    if(view==='check')return [['七月','控えのない日はない'],['八月',august.missingDays+'日分の控えがなく、その日の運航も遅れも分からない']];
    return [['港の控え','まだ調べていない']];
  },
  checks:{'遅れた便の数を記す':s=>s.view==='count','全便のうちの割合を記す':s=>s.view==='rate','控えのない日を記す':s=>s.view==='check'},
};

const writeNotice={
  prompt:'村に知らせを貼る前に、読んだ人が「何の数か」「どこから来たか」「分からない日はあるか」を確かめられるようにしよう。まず便の数だけで結論を出した下書きを試せます。',
  controls:{source:'港の記録係の控えだと添える',figure:'記録のある便を分母にした割合の表を添える',
    gap:'八月は一日分の控えがないと添える',fewer:'「港の遅れは改善した」と書く',
    equal:'「記録のある便に占める割合は同じ」と書く',review:'掲示してよいか確かめる'},
  start:()=>({parts:[],claim:null,result:null,note:''}),
  send(state,action){
    if(action==='fewer'||action==='equal')return {...state,claim:action,result:null,note:'知らせの結びを書き直した。'};
    if(action!=='review')return {...state,parts:[...new Set([...state.parts,action])],result:null,note:'下書きに札を添えた。'};
    const {parts,claim}=state;
    if(claim==='fewer')return {...state,result:'overreach',note:'便数は減ったが、割合は同じ。改善したかはこの控えでは分からない。'};
    if(claim!=='equal'||parts.length!==3)return {...state,result:'incomplete',note:'根拠をたどれるよう、結び、控えの出所、割合の表、記録のない日をそろえよう。'};
    return {...state,result:'ready',note:'記録のある便に限った数字と、不明な日を分けて掲示できた。'};
  },
  read({parts,claim,note}){
    const {july,august}=logbook;
    const notices={source:'出所：港の記録係',figure:'割合の表：七月'+rate(july)+'％・八月'+rate(august)+'％',
      gap:'八月は'+august.missingDays+'日分の控えなし'};
    return [['下書きに添えた札',parts.map(key=>notices[key]).join('／')||'まだない'],
      ['結び',claim==='fewer'?'港の遅れは改善した':claim==='equal'?'記録のある便に占める割合は同じ':'まだ書いていない'],['したこと',note]];
  },
  checks:{
    '便の数だけでは改善といえないことを記す':s=>s.result==='overreach',
    '根拠を足して、掲示できた知らせを記す':s=>s.result==='ready',
  },
};

export const workshopHarborFiguresAndNoticesExperiments={
  'workshop-switch-between-delay-counts-and-rates-to-explore-a-harbor-dataset':changingConditions([displays,preview]),
  'workshop-build-a-data-backed-harbor-story-from-observations-sources-and-uncertainty':playEvents([compare,writeNotice]),
};
