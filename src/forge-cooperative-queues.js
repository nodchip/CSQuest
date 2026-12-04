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

const singleSelection={ok:false,lines:['試す札を1枚選びましょう。']};

function trial(choices,answer,describe){
 return {choices,answer,run:choice=>choice.length===1?
  {ok:choice[0]===answer,lines:describe(choice[0])}:singleSelection};
}

export const cooperativeTrials={
 yield:trial(['Aを最後まで続ける','時刻2でAが自分から順番を譲る','時刻2でBをAと同時に動かす'],1,index=>{
  const result=cooperativeTimeline(index===1);
  return [
   index===2?'作業台は一つなので、AとBを同時に動かせません。':
    '選んだ順では、Bは時刻 '+result.shortStart+' に始まり、時刻 '+result.shortEnd+' に完了します。',
   'Aが譲るとBは時刻3、Aは時刻7で完了します。Aが譲らないとAは時刻6、Bは時刻7です。',
   'ユーザー空間の協調型スケジューラでは、実行中の仕事が順番を譲るまで、同じ作業台の別の仕事を始められません。',
  ];
 }),
 suspend:trial(['合図を待つ間、作業台も止める','合図が来るまで何度も確認し、その間は作業台を譲らない','Aだけを休ませ、合図が来たら実行待ちに戻す'],2,index=>{
  const result=waitingTimeline(index===2);
  return [
   '選んだ方法でBは時刻 '+result.otherStart+' に始まり、時刻 '+result.otherEnd+' に完了します。Aの完了は時刻 '+result.waitingEnd+' です。',
   '作業台を止めたり、譲らずに調べ続けたりすると、別の仕事も進みません。',
   '非同期で待てる装置なら、Aだけを中断してBを動かせます。装置の通知を受けたら、Aを実行できる仕事に戻します。',
  ];
 }),
 wait:trial(['最初に読んだ「1」を頼りに、次の鐘が鳴るまで待つ','札を読み直し、今も「1」ならそのまま待つように、一度に頼む','札が「0」になってから次の鐘を待つ'],1,index=>{
  const result=futexTrace({releasedBeforeWait:true,compare:index===1});
  return [
   'Aが道具を置いてからBが待とうとしました。鐘を聞いたのは '+result.wakeCount+' 人。Bは「'+(result.acquired?'もう空いたと案内された':'鐘を待つことにした')+'」。',
   result.acquired?'Bは待たずに戻り、空いた錠を取れました。':'Bは先に出た通知を受け取れず、この場面では眠ったままです。',
   '管理役に、札を読むことと、使用中なら待つことを一緒に頼みます。もう0なら待たずに、錠を取れるか試せます。',
  ];
 }),
 wake:trial(['目が覚めたBは、値を確かめてから錠を取る操作を試す','目が覚めたBは、すでに錠を持っているものとして進む','通知を受けたBが、ほかの人の錠を解放する'],0,index=>{
  const clear=futexTrace(),contended=futexTrace({competing:true});
  return [
   'Aが0にしてから待つ人を起こしました。Cが来ない場合は起きたBが錠を取れます。通知された人数は '+clear.wakeCount+' 人です。',
   'Bが動き出す前にCが錠を取る場合も、通知された人数は '+contended.wakeCount+' 人です。'+
    (index===0?'Bは取れなかったので、値を見て待つかを判断します。':'錠を取ったCの作業と重なり、共有する記録を守れません。'),
   '鐘が鳴っても、錠はまだ手元にありません。空きを確かめて錠を取り、空いていなければ管理役に待たせてもらいます。',
  ];
 }),
 disk:trial(['遠い70番へ先に向かう','近い12番へ先に向かう','10番で次の要求を待つ'],1,index=>{
  const distances=['arrival','near'].map(key=>roleReplay(key,roleSequence(key).slice(0,9)).movement);
  return [
   '70番を先にすると、10 → 70 → 12 で移動 '+distances[0]+'。12番を先にすると、10 → 12 → 70 で移動 '+distances[1]+'。',
   ['先着順を守れますが、この2件では移動が増えます。','2件とも読み、移動を少なくできました。','移動はありませんが、読み終えた依頼もありません。'][index],
   'これは位置を移動して読む装置の模型です。別の依頼が次々に来るときは、遠い依頼を待たせ続けない仕組みも検討します。',
  ];
 }),
 network:trial(['並んでいる順に、Aの4枚を送ってからBの1枚を送る','Aの札だけを送り、Bの札は次の便に回す','AとBに1枚ずつ送り、次にAの残りを送る'],2,index=>{
  const result=dispatchPackets(index===2);
  return [
   index===1?'Bの札が届きません。':'送る順は '+result.sent.join(' → ')+'。Bの到着は時刻 '+result.firstB+' です。',
   '先着順ではBは時刻5です。宛先別の待ち列から交互に送るとBは時刻2です。Bが空になったらAの残りを送ります。',
   'この模型は全札が時刻0にあり、1枚あたり1刻です。実際の通信の道では、データのサイズや遅延の目標に合わせて方式を選びます。',
  ];
 }),
 project:trial(['Aを時刻0、Bを3、Cを5から始める','AとCを時刻0に始め、Aが終わる時刻3からBを進める','BとAを時刻0に始め、Cを時刻3から進める'],1,index=>{
  const result=projectTimeline(projectPlans[index]);
  return [
   result.possible?'この計画では全作業が時刻 '+result.finish+' に完了します。':'Bを始めるのに必要なAがまだ終わっていません。',
   'AとBには先に済ませる順があります。Cは別の担当が時刻0から進められます。',
   'Aに3刻、続くBに2刻かかるので、時刻5より早くは終わりません。Cを並行して進めれば、この時刻に間に合います。',
  ];
 }),
 counter:trial(['案内の種類を問わず、到着した順に呼ぶ','期限のある人を先に呼ぶ。期限のある人がいなければ、ふつうの案内を行う','期限のある人を先に呼ぶ。ただし、3刻以上待った人がいれば、その人を次に呼ぶ'],2,index=>{
  const result=counterTimeline(index);
  return [
   result.map(({name,finish})=>name+'は時刻 '+finish+' に終了').join('。')+'。',
   '先着順だと丙が時刻5に終わり、時刻3の期限を過ぎます。いつも期限を優先すると、乙は時刻5まで呼ばれません。',
   '待ち時間も規則に入れると、この到着順では丙を時刻3までに終え、乙を時刻4に案内できます。到着が集中するときも両方の条件を満たせるかは別に確かめます。',
  ];
 }),
};
