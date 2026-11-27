import {dagTasks} from './parallel-dag.js';

const tasks=Object.keys(dagTasks);
const tick={A:4,B:1,C:2,D:1};
const requiredEdges=tasks.flatMap(id=>dagTasks[id].needs.map(from=>[from,id]));
const edgeCards=[['A','B'],['B','C'],['D','A'],['A','C'],['C','D'],['A','D']];
const graphAnswer=requiredEdges.map(([from,to])=>edgeCards.findIndex(([a,b])=>a===from&&b===to));
const comma=values=>values.join('・')||'なし';

export function runLanternSchedule(edges,workers){
 const pending=new Set(tasks),running=[],completed=new Set(),timeline=[];
 let time=0;
 while(pending.size||running.length){
  for(const id of pending){
   if(running.length===workers)break;
   if(edges.some(([from,to])=>to===id&&!completed.has(from)))continue;
   const entry={id,start:time,end:time+tick[id]};
   pending.delete(id);
   running.push(entry);
   timeline.push(entry);
  }
  if(!running.length)break;
  time=Math.min(...running.map(entry=>entry.end));
  for(let i=running.length-1;i>=0;i--){
   if(running[i].end===time)completed.add(running.splice(i,1)[0].id);
  }
 }
 const endTimes=Object.fromEntries(timeline.map(entry=>[entry.id,entry.end]));
 const premature=timeline.filter(({id,start})=>dagTasks[id].needs.some(from=>endTimes[from]===undefined||endTimes[from]>start)).map(({id})=>id);
 return {time,timeline,waiting:[...pending],premature};
}

const correct=runLanternSchedule(requiredEdges,2);
const serial=runLanternSchedule(requiredEdges,1);
const redundantOrder=[...requiredEdges,['A','B']];
const serialized=runLanternSchedule(redundantOrder,2);
const span=runLanternSchedule(requiredEdges,tasks.length).time;
const work=Object.values(tick).reduce((sum,t)=>sum+t,0);

function choose(choices,answer,describe){
 return {choices,answer,run(selected){
  if(!selected.length)return {ok:false,lines:['試す札を選びましょう。']};
  const ok=selected.length===answer.length&&answer.every(value=>selected.includes(value));
  return {ok,...describe(selected,ok)};
 }};
}

function describeSchedule(model){
 if(model.waiting.length)return '前提がそろわず、'+comma(model.waiting)+' が始まらないままです。';
 if(model.premature.length)return comma(model.premature)+' を始めた時点で、使う計算結果がまだありません。';
 return '最後の仕事が終わるまで '+model.time+' 刻。Ｄの計算結果は '+dagTasks.D.value+' です。';
}

const startMissing=requiredEdges.filter(([a,b])=>a!=='A'||b!=='C');

export const harborWorkTrials={
 graph:choose(edgeCards.map(([a,b])=>a+' → '+b),graphAnswer,(selected,ok)=>{
  const edges=selected.map(i=>edgeCards[i]).filter(Boolean);
  const result=runLanternSchedule(edges,2);
  return {lines:[
   describeSchedule(result),
   'ＣはＡ・Ｂの答えを受け取り、ＤはＣの答えを受け取ります。ＡとＢの間には、待つ必要がありません。Ａ→ＤはＣを経由する経路でも順序が守られます。',
   'Ｄ→Ａを足すと、互いの完了を待つ輪ができて進めない作業が残ります。',
  ],plot:ok?{graph:true,timeline:result.timeline}:null};
 }),
 timeline:choose([
  '先にＡを終え、Ｂを始める。ＡとＢが終わったあとにＣとＤを続ける',
  'ＡとＢを一緒に始め、両方の答えがそろってからＣ、その後にＤを始める',
  'ＡとＢを一緒に始め、先に終わるＢの答えだけでＣを始める',
 ],[1],selected=>{
  const result=[serialized,correct,runLanternSchedule(startMissing,2)][selected[0]]??correct;
  return {lines:[
   describeSchedule(result),
   'Ａは４刻、Ｂは１刻です。同時に始めても、Ｃは遅いほうのＡが終わる４刻まで待ちます。',
  ],plot:{timeline:result.timeline}};
 }),
 bounds:choose([
  '作業の時間の合計は８刻。依存を伝って一番長いＡ→Ｃ→Ｄが７刻かかる',
  '二人なら８刻の半分の４刻で必ず終わる。どの仕事が先かは時間に影響しない',
  '一番時間がかかる仕事はＡの４刻。どの人数でも４刻で終われる',
 ],[0],(selected,ok)=>({lines:[
  '全作業を一人で行うと '+serial.time+' 刻。この合計を仕事量といいます。各作業を分けられない模型です。',
  '待たずに始められる仕事を増やせても、Ａ→Ｃ→Ｄは合計 '+span+' 刻。この最長の経路がクリティカルパスです。',
  ok?'二人で７刻に達しました。この例でさらに人を増やしても７刻より短くなりません。':'仕事量を人数で割った時間と、依存の最長経路の時間は、どちらも下回れない下限です。',
 ],plot:{graph:true,timeline:correct.timeline}})),
 repair:choose([
  'Ｂ→Ｃを外し、Ａが終わったらＢを待たずにＣを始める',
  'Ｃ→Ｄを外して、最後の調整を最初に始める',
  'Ａ→Ｂを外す。ＡとＢは互いの答えを使わず、両方とも終わればＣを始められる',
 ],[2],(selected,ok)=>{
  const edges=ok?requiredEdges:redundantOrder.filter(([a,b])=>selected[0]===0?(a!=='B'||b!=='C'):(a!=='C'||b!=='D'));
  const result=runLanternSchedule(edges,2);
  return {lines:[
   'Ａが終わるまでＢを待たせる決まりでは、二人いても '+serialized.time+' 刻です。',
   describeSchedule(result),
   '結果を受け渡すために必要な矢印を残します。完了のしるしは取り消さないので、前提がそろった作業はその時から始められます。',
  ],plot:{timeline:result.timeline}};
 }),
 grain:choose([
  '荷物ごとに一つの束にし、二人が６束ずつ担当する',
  '６個ずつ二つの束にし、一人が一束ずつ担当する',
  'すべて12個を一つの束にして、一人に任せる',
 ],[1],selected=>{
  const size=[1,6,12][selected[0]]??6;
  const bundles=12/size;
  const duration=Math.ceil(bundles/2)*(size+1);
  return {lines:[
   '束の数は '+bundles+'。各束は準備１刻と荷物を数える '+size+' 刻。選んだ分担は '+duration+' 刻で終わります。',
   '細かすぎると準備が増え、大きすぎると一人に仕事が偏ります。12個をこの二人で数える場合は、６個ずつで７刻です。',
  ]};
 }),
};

export function drawLanternSchedule(report,plot){
 if(!plot)return;
 if(plot.graph){
  report.insertAdjacentHTML('beforeend',`<figure class="quest-trial-figure"><figcaption>計算の依存図</figcaption><pre class="lantern-dependency-graph" aria-hidden="true">A ─┐\n   ├→ C → D\nB ─┘</pre><p>ＡとＢはそれぞれＣにつながり、ＣはＤにつながります。</p></figure>`);
 }
 report.insertAdjacentHTML('beforeend',`<table class="quest-study-table"><caption>仕事の始まりと終わり</caption><thead><tr><th scope="col">仕事</th><th scope="col">開始</th><th scope="col">終了</th></tr></thead><tbody>${plot.timeline.map(({id,start,end})=>`<tr><th scope="row">${id}</th><td>${start}刻</td><td>${end}刻</td></tr>`).join('')}</tbody></table>`);
}
