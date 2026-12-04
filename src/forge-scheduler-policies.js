import {planSchedule} from './endgame-scheduling.js';
import {goalSchedule} from './scheduler-goals.js';
import {createShortestTrial,shortestNext,shortestStats,shortestStep} from './shortest-scheduling.js';
import {createStarvationTrial,starvationNext,starvationStep} from './starvation.js';
import {createTimerQueueLab,timerQueueAct} from './timer-queue-lab.js';

export const firstResponseCards=['始めた仕事を終えてから、到着した順に進める','待っている仕事があれば1刻ごとに交代する','最後に届いた仕事を全ての仕事より優先し続ける'];
export const shorterWorkCards=['始めた仕事を続け、次は短い仕事から選ぶ','新しく届いた仕事も含め、残り時間が最も短い仕事へ途中で交代できる','始めた仕事を続け、その後も先着順で進める'];
export const feedbackQueueCards=['上の列で使った時間を、装置待ちの前後で合計する','装置待ちが終わるたびに、上の列で使った時間を0に戻す','新着も再開も下の列に置き、上の列は使わない'];
export const fairnessCards=['手紙の列が空いてから、待っていた修理に手を付ける','待った刻数に応じて修理の札の優先度を上げる','手紙の優先度はそのままにして、古い手紙から先に扱う'];
export const shareCards=['A を4刻、B を4刻','A を2刻、B を6刻','A を8刻、B を0刻'];
export const timerOrderCards=['1つの時計をいちばん早い予定に設定し直す','そのまま時刻3の鐘が鳴るのを待つ','時刻7までの予定をまとめて一度だけ知らせる'];
export const purposeCards=['優先度を期限の早さで決める','同じ時間ずつ順に交代する','短い仕事を最後に回す'];
export const lateDeadlineCards=['始めた A を終えるまで替えない','B が届いた時点で期限を比べ、B に切り替える','B が届くまで炉を1刻空けておく'];

const oneCard={ok:false,lines:['試す札を1枚選びましょう。']};
const interactiveJobs=[['A',0,5],['B',1,1],['C',1,1]];
export function compareForgeResponse(){
 return ['fcfs','round'].map(method=>{
  const {steps,finished}=planSchedule({jobs:interactiveJobs,method});
  return {order:steps.map(step=>step.current),response:interactiveJobs.map(([id,arrival])=>
   steps.find(step=>step.current===id).time-arrival),finished};
 });
}

export function compareShortJobs(){
 const shortest=['sjf','srtf'].map(method=>{
  let state=createShortestTrial(method);
  while(shortestNext(state))state=shortestStep(state,shortestNext(state));
  return {total:shortestStats(state).total,order:state.history};
 });
 const arrivalJobs=[['A',0,8],['B',1,4],['C',2,2]];
 const {steps,finished}=planSchedule({jobs:arrivalJobs,method:'fcfs'});
 shortest.push({total:arrivalJobs.reduce((sum,[id,arrival])=>sum+finished[id]-arrival,0),order:steps.map(step=>step.current)});
 return shortest;
}

export function feedbackQueueTrace(method){
 const jobs=[
  {id:'A',bursts:[6],used:0,available:0},
  {id:'B',bursts:[1,1,1],used:0,available:0},
 ];
 const trace=[];
 for(let time=0;jobs.some(job=>job.bursts.length);time++){
  const level=job=>Number(method!==2 && job.used<2);
  const ready=jobs.filter(job=>job.bursts.length && job.available<=time)
   .sort((a,b)=>level(b)-level(a)||a.available-b.available||a.id.localeCompare(b.id));
  const job=ready[0];
  if(!job){trace.push({time,id:null});continue;}
  const before=level(job);
  job.used++;
  job.available=time+1;
  if(--job.bursts[0]===0){
   job.bursts.shift();
   if(job.bursts.length){
    job.available=time+3;
    if(method===1)job.used=0;
   }
  }
  trace.push({time,id:job.id,before,after:level(job)});
 }
 return trace;
}

export function compareForgeStarvation(){
 return ['fixed','aging'].map(method=>{
  let state=createStarvationTrial(method);
  while(starvationNext(state))state=starvationStep(state,starvationNext(state));
  return state;
 });
}

export function shareForgeTime(){
 const jobs=[{id:'A',stride:3,pass:0},{id:'B',stride:1,pass:0}];
 const order=[];
 for(let time=0;time<8;time++){
  const job=jobs[0].pass<=jobs[1].pass?jobs[0]:jobs[1];
  order.push(job.id);
  job.pass+=job.stride;
 }
 return order;
}

export function runForgeTimerQueue(method){
 const setup=['arm:3','tick','insert'];
 const rearm=['arm:2','advance','service','arm:3','advance','service','arm:7','advance','service'];
 const actions=[...setup,...[rearm,['advance'],['arm:7']][method]];
 let state=createTimerQueueLab();
 const alerts=[];
 for(const action of actions){
  const result=timerQueueAct(state,action);
  if(!result.ok)return {ok:false,alerts,message:result.message};
  if(action==='service')alerts.push({time:state.now,ids:result.state.delivered.slice(state.delivered.length)});
  state=result.state;
 }
 return {ok:true,alerts};
}

export function compareForgePurposes(){
 return ['edf','round'].map(method=>{
  const history=[];
  let state=goalSchedule(method,history);
  while(state.next){
   history.push(state.next);
   state=goalSchedule(method,history);
  }
  return state;
 });
}

export function compareLateDeadline(){
 const jobs=[{id:'A',arrival:0,work:5,due:6},{id:'B',arrival:1,work:1,due:2}];
 return [false,true].map(preempt=>{
  const finished={},order=[];
  const remaining=jobs.map(job=>({...job}));
  let active=null;
  for(let time=0;remaining.some(job=>job.work);time++){
   if(preempt || !active?.work)active=remaining.filter(job=>job.arrival<=time && job.work)
    .sort((a,b)=>a.due-b.due)[0];
   order.push(active.id);
   if(--active.work===0)finished[active.id]=time+1;
  }
  return {finished,order,onTime:jobs.every(job=>finished[job.id]<=job.due)};
 });
}

export function runForgeResponse(choice){
 if(choice.length!==1)return oneCard;
 const [first,round]=compareForgeResponse();
 return {ok:choice[0]===1,lines:[
  '先着順　'+first.order.join('・')+'。B の初回待ちは '+first.response[1]+' 刻、C は '+first.response[2]+' 刻。',
  '1刻ずつ交代　'+round.order.join('・')+'。B の初回待ちは '+round.response[1]+' 刻、C は '+round.response[2]+' 刻。',
  '長い仕事 A の完了は、先着順では時刻 '+first.finished.A+'、交代する場合は時刻 '+round.finished.A+'。切替えにかかる時間は省いた模型です。',
 ]};
}

export function runShortWork(choice){
 if(choice.length!==1)return oneCard;
 const [method]=choice,results=compareShortJobs();
 return {ok:method===1,lines:[
  '選んだ順番　'+results[method].order.join('・')+'。',
  '到着から完了までの時間を3件分足すと、最短の仕事を選んで途中で替えない方法は '+results[0].total+
   ' 刻、残り時間で選び直す方法は '+results[1].total+' 刻、先着順は '+results[2].total+' 刻です。',
  '残り時間を使う方式では、短い B や C が届くと長い作業を中断できます。各仕事の所要時間が分かっていると仮定しています。',
 ]};
}

export function runFeedbackQueue(choice){
 if(choice.length!==1)return oneCard;
 const [method]=choice,trace=feedbackQueueTrace(method);
 const rows=trace.map(({time,id,before})=>time+' 刻 '+(id?id+(before?'（上の列）':'（下の列）'):'待ち'));
 const interactive=trace.filter(slot=>slot.id==='B').map(slot=>slot.before?'上':'下');
 return {ok:method===0,lines:[
  ...rows,
  'B は '+interactive.join(' → ')+' の列で動きました。',
  '上の列では仕事ごとに使った時間を足し、2刻使い切ると下の列へ移します。途中で装置を待っても、それまで使った時間は残します。',
  '待つたびに戻す方式では、短く動いて自分から待つ仕事が上の列に居続けます。',
 ]};
}

export function runForgeStarvation(choice){
 if(choice.length!==1)return oneCard;
 const [fixed,aging]=compareForgeStarvation();
 return {ok:choice[0]===1,lines:[
  '固定の優先度 '+fixed.history.map(job=>job==='high'?'手紙':'修理').join('・')+'。5刻の間に修理は終わりません。',
  '待ち時間で優先度を上げる方法 '+aging.history.map(job=>job==='high'?'手紙':'修理').join('・')+'。修理は終わり、手紙が '+aging.backlog+' 通残りました。',
  '手紙が常に選ばれる条件では、修理はずっと待たされます。修理を選べるようにすると、その時間に着いた手紙は待ちます。',
 ]};
}

export function runForgeShare(choice){
 if(choice.length!==1)return oneCard;
 const order=shareForgeTime(),count=order.filter(id=>id==='A').length;
 return {ok:choice[0]===1,lines:[
  '実行順　'+order.join('・')+'。A は '+count+' 刻、B は '+(order.length-count)+' 刻です。',
  '各回で順番の値が小さい仕事を選びます。A が1刻使うと値を3、B が1刻使うと値を1増やします。初めはともに0で、同じ値なら A を先にします。',
  'どちらも実行を待っている間は、重み1対3に沿って時間を分けます。',
 ]};
}

export function runForgeTimer(choice){
 if(choice.length!==1)return oneCard;
 const result=runForgeTimerQueue(choice[0]);
 return {ok:result.ok,lines:[
  result.ok?'1つの時計を使い回し、満了した予定を順に知らせました。':result.message,
  ...result.alerts.map(({time,ids})=>'時刻 '+time+'。'+ids.join('・')+' を知らせる。'),
  '予定を時刻順に記録し、一番早い予定が変わったら時計を合わせ直します。同じ時刻の予定は1回の鐘をきっかけにまとめて処理します。',
 ]};
}

export function runForgePurpose(choice,expected){
 if(choice.length!==1)return oneCard;
 const [earliest,round]=compareForgePurposes();
 return {ok:choice[0]===expected,lines:[
  '期限の早い順。A は時刻 '+earliest.finished.A+' に完了し、B は時刻 '+earliest.first.B+' から開始。',
  '1刻ずつ交代。A は時刻 '+round.finished.A+' に完了し、B は時刻 '+round.first.B+' から開始。',
  'A が時刻3までに終わる必要があれば早い期限を優先します。B の初回応答を1刻以内に返す仕事なら、途中で交代するほうが条件に合います。',
  '必要な仕事量が炉の能力を超えると、順番を変えるだけで全員の期限を守ることはできません。',
 ]};
}

export function runLateDeadline(choice){
 if(choice.length!==1)return oneCard;
 const [serial,preempted]=compareLateDeadline();
 return {ok:choice[0]===1,lines:[
  '交代しない順番　'+serial.order.join('・')+'。B は時刻 '+serial.finished.B+' に終わり、時刻2の期限を過ぎます。',
  '途中で交代する順番　'+preempted.order.join('・')+'。B は時刻 '+preempted.finished.B+'、A は時刻 '+preempted.finished.A+' に終わります。',
  '最初の1刻を空けると、時刻6までに必要な6刻の作業を終えられません。A を始めておき、B が到着したら優先します。',
 ]};
}
