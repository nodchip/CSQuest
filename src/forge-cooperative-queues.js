import {roleReplay,roleSequence} from './scheduler-roles.js';

export function cooperativeTimeline(yieldEarly){
 const longEnd=6,shortReady=2;
 const shortStart=yieldEarly?shortReady:longEnd;
 return {shortStart,shortEnd:shortStart+1,longEnd:longEnd+Number(yieldEarly)};
}

export function waitingTimeline(suspendTask){
 const signal=4,otherReady=1;
 const otherStart=suspendTask?otherReady:signal+1;
 return {otherStart,otherEnd:otherStart+2,waitingEnd:signal+1};
}

export function futexTrace({releasedBeforeWait=false,competing=false,compare=true}={}){
 const observed=1;
 let word=releasedBeforeWait?0:1;
 const parked=!compare||word===observed;
 const waitResult=parked?'待機':'EAGAIN';
 const wakeCount=releasedBeforeWait?0:Number(parked);
 word=0;
 if(competing)word=1;
 const acquired=(!parked||wakeCount===1)&&word===0;
 return {waitResult,wakeCount,acquired};
}

export function dispatchPackets(alternate){
 const queues=[['A','A','A','A'],['B']];
 const sent=[];
 let turn=0;
 while(queues.some(queue=>queue.length)){
  if(queues[turn].length)sent.push(queues[turn].shift());
  if(alternate||queues[turn].length===0)turn=1-turn;
 }
 return {sent,firstB:sent.indexOf('B')+1};
}

const jobs={
 A:{time:3,after:[]},B:{time:2,after:['A']},C:{time:2,after:[]},
};

export function projectTimeline(plan){
 const finishes={};
 for(const [job,start,worker] of plan){
  for(const predecessor of jobs[job].after){
   if(finishes[predecessor]===undefined||finishes[predecessor]>start){
    return {possible:false,finish:null};
   }
  }
  finishes[job]=start+jobs[job].time;
  if(plan.some(([other,otherStart,otherWorker])=>other!==job&&worker===otherWorker&&
   start<otherStart+jobs[other].time&&otherStart<finishes[job])){
   return {possible:false,finish:null};
  }
 }
 return {possible:true,finish:Math.max(...Object.values(finishes))};
}

const projectPlans=[
 [['A',0,1],['B',3,1],['C',5,2]],
 [['A',0,1],['C',0,2],['B',3,1]],
 [['B',0,2],['A',0,1],['C',3,2]],
];

export function counterTimeline(rule){
 const arrivals=[
  {name:'甲',group:'一般',at:0,time:2},{name:'乙',group:'一般',at:1,time:2},
  {name:'丙',group:'期限あり',at:1,time:1},{name:'丁',group:'期限あり',at:3,time:1},
  {name:'戊',group:'期限あり',at:4,time:1},
 ];
 const record=[];
 let time=0;
 while(record.length<arrivals.length){
  const waiting=arrivals.filter(visitor=>visitor.at<=time&&!record.some(item=>item.name===visitor.name));
  const urgent=waiting.find(visitor=>visitor.group==='期限あり');
  const reserved=waiting.find(visitor=>visitor.group==='一般'&&time-visitor.at>=3);
  const next=[waiting[0],urgent??waiting[0],reserved??urgent??waiting[0]][rule];
  if(!next){
   time++;
   continue;
  }
  time+=next.time;
  record.push({name:next.name,finish:time});
 }
 return record;
}

const singleSelection={ok:false,lines:['試す札を１枚選びましょう。']};

function trial(choices,answer,describe){
 return {choices,answer,run:choice=>choice.length===1?
  {ok:choice[0]===answer,lines:describe(choice[0])}:singleSelection};
}

export const cooperativeTrials={
 yield:trial(['Ａを最後まで続ける','時刻２でＡが自分から順番を譲る','時刻２でＢをＡと同時に動かす'],1,index=>{
  const result=cooperativeTimeline(index===1);
  return [
   index===2?'作業台は一つなので、ＡとＢを同時に動かせません。':
    '選んだ順では、Ｂは時刻 '+result.shortStart+' に始まり、時刻 '+result.shortEnd+' に完了します。',
   'Ａが譲るとＢは時刻３、Ａは時刻７で完了します。Ａが譲らないとＡは時刻６、Ｂは時刻７です。',
   'ユーザー空間の協調型スケジューラでは、実行中の仕事が順番を譲るまで、同じ作業台の別の仕事を始められません。',
  ];
 }),
 suspend:trial(['合図を待つ間、作業台も止める','合図が来るまで何度も確認し、その間は作業台を譲らない','Ａだけを休ませ、合図が来たら実行待ちに戻す'],2,index=>{
  const result=waitingTimeline(index===2);
  return [
   '選んだ方法でＢは時刻 '+result.otherStart+' に始まり、時刻 '+result.otherEnd+' に完了します。Ａの完了は時刻 '+result.waitingEnd+' です。',
   '作業台を止めたり、譲らずに調べ続けたりすると、別の仕事も進みません。',
   '非同期で待てる装置なら、Ａだけを中断してＢを動かせます。装置の通知を受けたら、Ａを実行できる仕事に戻します。',
  ];
 }),
 wait:trial(['最初に読んだ値だけを信じて待ち始める','現在の値が１なら待つという操作を、比べるところまで含めて一度に頼む','値が０に変わってから待ち始める'],1,index=>{
  const result=futexTrace({releasedBeforeWait:true,compare:index===1});
  return [
   'Ａが解放してから、Ｂが待ちに入ろうとした場合。すでに待っている人への通知は '+result.wakeCount+' 人。Ｂへの結果は '+result.waitResult+'。',
   result.acquired?'Ｂは待たずに戻り、空いた錠を取れました。':'Ｂは先に出た通知を受け取れず、この場面では眠ったままです。',
   'Linux の FUTEX_WAIT は、共有の値が期待値の１かを調べる操作と、待ちに入る操作を一体として扱います。値がすでに０なら EAGAIN で戻るので、錠を取る操作を試し直します。',
  ];
 }),
 wake:trial(['目が覚めたＢは、値を確かめてから錠を取る操作を試す','目が覚めたＢは、すでに錠を持っているものとして進む','通知を受けたＢが、ほかの人の錠を解放する'],0,index=>{
  const clear=futexTrace(),contended=futexTrace({competing:true});
  return [
   'Ａが０にしてから待つ人を起こしました。Ｃが来ない場合は起きたＢが錠を取れます。通知された人数は '+clear.wakeCount+' 人です。',
   'Ｂが動き出す前にＣが錠を取る場合も、通知された人数は '+contended.wakeCount+' 人です。'+
    (index===0?'Ｂは取れなかったので、値を見て待つかを判断します。':'錠を取ったＣの作業と重なり、共有する記録を守れません。'),
   '空いているときは、使う側だけで、空いているかを見て錠を取る一手を行えます。取り合いになったら管理役に待たせてもらいます。FUTEX_WAKE で起きたら、錠が取れるか確かめ直します。',
  ];
 }),
 disk:trial(['遠い70番へ先に向かう','近い12番へ先に向かう','10番で次の要求を待つ'],1,index=>{
  const distances=['arrival','near'].map(key=>roleReplay(key,roleSequence(key).slice(0,9)).movement);
  return [
   '70番を先にすると、10 → 70 → 12 で移動 '+distances[0]+'。12番を先にすると、10 → 12 → 70 で移動 '+distances[1]+'。',
   ['先着順を守れますが、この２件では移動が増えます。','２件とも読み、移動を少なくできました。','移動はありませんが、読み終えた依頼もありません。'][index],
   'これは位置を移動して読む装置の模型です。別の依頼が次々に来るときは、遠い依頼を待たせ続けない仕組みも検討します。',
  ];
 }),
 network:trial(['荷物札が並んだ順に送る','Ａの札だけ送る','宛先ＡとＢの待ち列から交互に１枚ずつ送る'],2,index=>{
  const result=dispatchPackets(index===2);
  return [
   index===1?'Ｂの札が届きません。':'送る順は '+result.sent.join(' → ')+'。Ｂの到着は時刻 '+result.firstB+' です。',
   '先着順ではＢは時刻５です。宛先別の待ち列から交互に送るとＢは時刻２です。Ｂが空になったらＡの残りを送ります。',
   'この模型は全札が時刻０にあり、１枚あたり１刻です。実際のネットワークでは、データのサイズや遅延の目標に合わせて方式を選びます。',
  ];
 }),
 project:trial(['Ａを時刻０、Ｂを３、Ｃを５から始める','ＡとＣを時刻０に始め、Ａが終わる時刻３からＢを進める','ＢとＡを時刻０に始め、Ｃを時刻３から進める'],1,index=>{
  const result=projectTimeline(projectPlans[index]);
  return [
   result.possible?'この計画では全作業が時刻 '+result.finish+' に完了します。':'Ｂを始めるのに必要なＡがまだ終わっていません。',
   'ＡとＢには先に済ませる順があります。Ｃは別の担当が時刻０から進められます。',
   'Ａに３刻、続くＢに２刻かかるので、時刻５より早くは終わりません。Ｃを並行して進めれば、この時刻に間に合います。',
  ];
 }),
 counter:trial(['いつも先に来た人から案内する','いつも期限のある人を先に案内する','期限のある人を先にし、３刻以上待った一般の人がいればその人から案内する'],2,index=>{
  const result=counterTimeline(index);
  return [
   result.map(({name,finish})=>name+'は時刻 '+finish+' に終了').join('。')+'。',
   '先着順だと丙が時刻５に終わり、時刻３の期限を過ぎます。いつも期限を優先すると、乙は時刻５まで呼ばれません。',
   '待ち時間も規則に入れると、この到着順では丙を時刻３までに終え、乙を時刻４に案内できます。到着が集中するときも両方の条件を満たせるかは別に確かめます。',
  ];
 }),
};
