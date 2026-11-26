import {traceReachability,traceTaskOrder} from './harbor-dependencies.js';
import {createTwoPhaseLocks,stepTwoPhaseLocks} from './serial.js';

const workers=['A','B','C'];
export const scheduleCases={
 chain:[['A','write','X',1],['C','write','Z',4],['B','read','X'],['B','write','Y',2],['C','read','Y']],
 cycle:[['A','read','X'],['B','read','Y'],['C','read','Z'],['B','write','X',2],['C','write','Y',3],['A','write','Z',1]],
 blind:[['A','write','X',1],['B','write','X',2],['A','write','X',3]],
};

const describeOp=([worker,action,item,value])=>worker+(action==='read'?' が '+item+' を読む':' が '+item+' に '+value+' を書く');
export const scheduleText=Object.fromEntries(Object.entries(scheduleCases).map(([name,ops])=>[name,ops.map(describeOp).join(' → ')]));
export const serialOrderCards=['A → C → B','C → B → A','A → B → C','B → A → C'];
const serialOrders=[['A','C','B'],['C','B','A'],['A','B','C'],['B','A','C']];
const cycleChoices=[['A','B'],['B','A'],['B','C'],['A','C'],['C','A']];
export const cycleCards=cycleChoices.map(([from,to])=>from+' → '+to);
export const viewOrderCards=['競合の順も読み取り元も保てる','競合の順を保てるが、最後に書く係が変わる','競合の順は保てないが、読み取り元と最後に書く係を保てる','どの直列順でも最後に書く係が変わる'];

export function conflictEdges(operations){
 const edges=new Map();
 for(const [index,[from,kind,item]] of operations.entries()){
  for(const [to,nextKind,nextItem] of operations.slice(index+1)){
   if(from!==to&&item===nextItem&&(kind==='write'||nextKind==='write'))edges.set(from+to,[from,to]);
  }
 }
 return [...edges.values()];
}

export function replaySchedule(operations,order){
 const values={},last={},observed=[];
 const indices=order?order.flatMap(worker=>operations.map((op,index)=>op[0]===worker?index:-1).filter(i=>i>=0)):
  operations.map((_,i)=>i);
 for(const index of indices){
  const [worker,kind,item,value]=operations[index];
  if(kind==='write'){
   values[item]=value;
   last[item]=worker;
  }else observed.push({index,worker,item,value:values[item]??0,source:last[item]??null});
 }
 return {values,last,observed};
}

export function sameScheduleView(operations,order){
 const scheduled=replaySchedule(operations),serial=replaySchedule(operations,order);
 return Object.entries(scheduled.last).every(([item,worker])=>serial.last[item]===worker)&&scheduled.observed
  .every(read=>serial.observed.some(candidate=>candidate.index===read.index&&candidate.source===read.source));
}

export const growthCards=[
 '鍵 X を取る → X を返す → 鍵 Y を取る',
 '鍵 X を取る → 鍵 Y を取る → X を返す → Y を返す',
 '鍵 X を取る → 鍵 Y を取る → X を返す → 鍵 Z を取る',
];
const growthActions=[
 ['take:X','release:X','take:Y'],
 ['take:X','take:Y','release:X','release:Y'],
 ['take:X','take:Y','release:X','take:Z'],
];
export const strictLockCards=[
 'X を書いた直後に、X の鍵を返す',
 'A が確定するか取り消すまで、X の書込み鍵を持つ',
 'B に、A の未確定の値を読ませてから待たせる',
];

export const victimCards=['変更の多い A を取り消す','A を待っている D を取り消す','変更が一番少ない C を取り消す','４人全員を待たせる'];
export const lockOrderCards=['鍵を取る順は各自で決め、先に取った鍵は持ったまま待つ','全員が X → Y の順に鍵を取る','A は X → Y、B は Y → X の順にする'];

export function growthTrial(index){
 let state=createTwoPhaseLocks();
 const log=[];
 for(const action of growthActions[index]){
  state=stepTwoPhaseLocks(state,action);
  log.push(state.message);
 }
 return {log,state};
}

export function writeLockTrial(index){
 const original=5,draft=7,heldUntilRollback=index===1;
 return {during:heldUntilRollback?null:draft,after:original,heldUntilRollback};
}

const lockHolders={X:'A',Y:'B',Z:'C'};
const waitingFor={A:'Y',B:'Z',C:'X',D:'X'};
export function waitingGraph(victim=null){
 const remaining=Object.keys(waitingFor).filter(worker=>worker!==victim);
 const edges=remaining
  .map(worker=>[worker,lockHolders[waitingFor[worker]]])
  .filter(([,owner])=>owner!==victim);
 const {matrix}=traceReachability(remaining,edges);
 return {edges,cycle:remaining.filter((_,index)=>matrix[index][index])};
}

export function twoLockOrder(index){
 const owners={X:null,Y:null},wait=new Map(),logs=[];
 const ordered=index===1;
 const requests=[['A','X'],['B',ordered?'X':'Y'],['A','Y']];
 if(!ordered)requests.push(['B','X']);
 for(const [worker,key] of requests){
  if(owners[key]){
   wait.set(worker,owners[key]);
   logs.push(worker+' は '+key+' を持つ '+owners[key]+' を待ちます。');
  }else{
   owners[key]=worker;
   logs.push(worker+' が '+key+' を取りました。');
  }
 }
 const {matrix}=traceReachability(['A','B'],[...wait]);
 const blocked=matrix[0][0]||matrix[1][1];
 return {blocked,logs:[...logs,blocked?'互いが終わるのを待つ輪ができました。':'A が両方を使い終えたあと、B も両方を取れます。']};
}

const edgesText=edges=>edges.map(([from,to])=>from+' → '+to).join('、')||'なし';
const needOne={ok:false,lines:['試す札を１枚選びましょう。']};
export function runSerialOrder(choice){
 if(choice.length!==1)return needOne;
 const [index]=choice,ops=scheduleCases.chain,edges=conflictEdges(ops);
 const order=traceTaskOrder(workers,edges,serialOrders[index]);
 return {ok:order.done,lines:[
  '作業の記録　'+scheduleText.chain+'。',
  '同じ欄を使い、少なくとも一方が書く操作に競合があります。今回の矢印は '+edgesText(edges)+'。',
  order.done?'選んだ順番は競合の向きをすべて保ちます。':order.rejected+' より前に、まだ終えていない作業があります。',
  '矢印に循環がなければ、矢印に従って並べた順と競合等価になります。',
 ]};
}

export function runSerialCycle(choice){
 const ops=scheduleCases.cycle,edges=conflictEdges(ops),chosen=choice.map(index=>cycleChoices[index]);
 const ok=chosen.length===edges.length&&edges.every(([from,to])=>chosen.some(edge=>edge[0]===from&&edge[1]===to));
 return {ok,lines:[
  '選んだ矢印　'+edgesText(chosen)+'。操作から得られる矢印　'+edgesText(edges)+'。',
  'A は B が書く前に X を読み、B は C が書く前に Y を読み、C は A が書く前に Z を読みました。',
  'この循環の全てを守る直列順はありません。どの係から始めても、別の係が先に必要です。',
 ]};
}

export function runViewOrder(choice){
 if(choice.length!==1)return needOne;
 const [index]=choice,ops=scheduleCases.blind,view=sameScheduleView(ops,['B','A']);
 return {ok:index===2&&view,lines:[
  '元の競合の矢印は '+edgesText(conflictEdges(ops))+'。互いを先にする必要があり、循環しています。',
  '元の順の X は '+replaySchedule(ops).values.X+'、B → A で一人ずつ実行した X は '+replaySchedule(ops,['B','A']).values.X+'。どちらも最後の書込みは A で、読み取りはありません。',
  '読んだ値の出どころ（初期値か、書いた取引か）と、最後に書いた取引を保てるかを見るビュー等価では、B → A と等価です。一般には最後の値だけを比べても判定できません。',
 ]};
}

export function runGrowth(choice){
 if(choice.length!==1)return needOne;
 const [index]=choice,{log,state}=growthTrial(index);
 return {ok:!state.denied&&state.held.length===0,lines:[...log,
  '二相ロックでは、鍵を集める段階と、鍵を返す段階を分けます。一つでも返した後は、新たな鍵を取れません。',
 ]};
}

export function runWriteLock(choice){
 if(choice.length!==1)return needOne;
 const trial=writeLockTrial(choice[0]);
 return {ok:trial.heldUntilRollback,lines:[
  'A が X を 7 に書き換え、まだ確定していない段階で、B が X を読もうとしました。',
  trial.during===null?'B は待ちました。':'B は未確定の '+trial.during+' を読みました。',
  'A が取り消した後、X は '+trial.after+' です。',
  '厳密な二相ロックでは、書込み鍵を確定・取消しまで保ち、別の取引による未確定値の読取りを防ぎます。',
 ]};
}

export function runVictim(choice){
 if(choice.length!==1)return needOne;
 const [index]=choice,before=waitingGraph(),victim=['A','D','C',null][index],after=waitingGraph(victim);
 return {ok:index===2&&after.cycle.length===0,lines:[
  '待つ側から鍵の持ち主への矢印　'+edgesText(before.edges)+'。待ちの輪にいるのは '+before.cycle.join('・')+'。',
  (victim?victim+' を取り消して鍵を返した後':'全員を待たせた場合')+'の矢印　'+edgesText(after.edges)+'。',
  after.cycle.length?'まだ待ちの輪があります。':'待ちの輪が解けました。空いた鍵を使う係から再開できます。',
  '待ちの輪にいない D を取り消しても、輪は消えません。今回は、輪にいる係のうち手戻りが少ない C を選べます。',
 ]};
}

export function runLockOrder(choice){
 if(choice.length!==1)return needOne;
 const trial=twoLockOrder(choice[0]);
 return {ok:!trial.blocked,lines:[...trial.logs,
  '全員が同じ順に鍵を取ると、後ろの鍵を持ったまま前の鍵を待つ作業がなくなり、鍵の順による待ちの輪を防げます。',
 ]};
}
