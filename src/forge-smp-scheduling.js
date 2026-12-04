import {cacheAffinitySchedule} from './cache-affinity.js';
import {multiSchedule} from './multiprocessor-roles.js';

export const affinityPlaceCards=['A と B を炉1で続ける','A は炉1、B は炉2に分ける','A と B を炉2へ移す'];
export const stealWorkCards=['炉1だけですべての札を処理する','炉2が空くたびに炉1の待ち列から札を取る','炉2へすべての札を移す'];
export const dispatchRoleCards=['炉1だけが受付を担当する非対称型','どちらの炉も自分で受付できる対称型','片方が止まったら残りの炉も止める'];
export const ownerReadCards=['主記憶の0を読み、写しは変えない','炉1から6を受け取り、両炉が共有できる状態にする','炉1の6を消し、炉2に古い0を置く'];
export const invalidateWriteCards=['炉1の6を残し、炉2だけ7を使う','炉1の写しを無効にし、炉2が更新した7を持つ','主記憶を書き換えれば、炉1には何も通知しなくてよい'];
export const evictionCards=['炉2の7を主記憶に書き戻してから外す','炉2の7は外し、主記憶には6を残す','炉1の写しだけを無効にし、炉2はそのままにする'];

const oneCard={ok:false,lines:['試す札を1枚選びましょう。']};
const forgeJobs=[{id:'A',work:4},{id:'B',work:2},{id:'C',work:2},{id:'D',work:2}];
export function scheduleForgeQueues(method){
 const pending=method===2?[[],[...forgeJobs]]:[[...forgeJobs],[]];
 const active=[null,null],starts=[],ends={};
 for(let time=0;Object.keys(ends).length<forgeJobs.length;time++){
  for(const core of [0,1]){
   if(active[core])continue;
   const job=pending[core].shift()??(method===1?pending[1-core].pop():null);
   if(!job)continue;
   const cold=core===1;
   active[core]={id:job.id,remaining:job.work+Number(cold)};
   starts.push({time,core:core+1,id:job.id,cold});
  }
  for(const core of [0,1]){
   const job=active[core];
   if(job && --job.remaining===0){
    ends[job.id]=time+1;
    active[core]=null;
   }
  }
 }
 return {starts,ends,makespan:Math.max(...Object.values(ends))};
}

const invalidLine={state:'I',value:null};
export function coherentLineTrace(operations){
 const caches={A:invalidLine,B:invalidLine};
 let memory=0;
 return operations.map(([kind,core,value])=>{
  const other=core==='A'?'B':'A';
  const mine=caches[core],peer=caches[other];
  let read=null,source=null;
  if(kind==='read'){
   if(mine.state!=='I'){
    read=mine.value;
    source='local';
   }else{
    if(peer.state==='M'){
     memory=peer.value;
     caches[other]={state:'S',value:memory};
    }
    source=peer.state==='M'?'peer':'memory';
    read=memory;
    caches[core]={state:'S',value:read};
   }
  }else if(kind==='write'){
   if(peer.state==='M')memory=peer.value;
   caches[other]=invalidLine;
   caches[core]={state:'M',value};
  }else if(kind==='evict'){
   if(mine.state==='M')memory=mine.value;
   caches[core]=invalidLine;
  }else{
   throw new RangeError('写しへの操作が不正です。');
  }
  return {kind,core,memory,caches:{...caches},read,source};
 });
}

const ownerReadOperations=[['write','A',6],['read','B']];
const writeOperations=[...ownerReadOperations,['write','B',7]];
const forgeCacheReport=({caches,memory})=>'炉1 '+caches.A.state+(caches.A.value===null?'':'・'+caches.A.value)
 +' ／ 炉2 '+caches.B.state+(caches.B.value===null?'':'・'+caches.B.value)+' ／ 主記憶 '+memory+'。';
const cacheLegend='M は更新後で主記憶への書戻し待ち、S は共有できる写し、I は無効です。';

export function runForgeAffinity(choice){
 if(choice.length!==1)return oneCard;
 const [method]=choice;
 const trials=['00','01','11'].map(assign=>cacheAffinitySchedule('together',assign));
 return {ok:method===1,lines:[
  ...trials.map((trial,index)=>affinityPlaceCards[index]+'。全部が終わるまで '+trial.makespan+' 刻。'),
  '分けたとき、A は控えを使って2刻です。B は炉2で控えを取り直して3刻かかります。その間も A を進められます。',
  '同じ炉を使い続けると手元の控えに残る控えを利用できます。炉が空いているなら、控えの取り直しがあっても分担した方が早い場合があります。',
 ]};
}

export function runStealWork(choice){
 if(choice.length!==1)return oneCard;
 const [method]=choice,trial=scheduleForgeQueues(method);
 return {ok:method===1,lines:[
  ...trial.starts.map(({time,core,id,cold})=>'時刻 '+time+'。炉 '+core+' が '+id+' を開始'+(cold?'、控えの取り直しに1刻。':'。')),
  '全て終わるまで '+trial.makespan+' 刻。炉1だけなら '+scheduleForgeQueues(0).makespan+' 刻。',
  '空いている炉は待ち列の仕事を受け取ります。すでに動いている仕事はそのまま続けます。',
 ]};
}

export function runDispatchRoles(choice,scene){
 if(choice.length!==1)return oneCard;
 const asym=multiSchedule(scene,'asymmetric'),sym=multiSchedule(scene,'symmetric');
 return {ok:choice[0]===(scene==='small'?0:1),lines:[
  asym.completed?'受付を炉1に固定して準備なしで進めると '+asym.time+' 刻。':'受付を炉1に固定すると、炉1の停止後は依頼を割り当てられません。',
  'どちらも受け付ける方式は使える炉 '+sym.workers+' 台、用意 '+sym.setup+' 刻を含め '+sym.time+' 刻。',
  scene==='small'?'1件なら事前に担当を決めておくと受渡しの準備を省けます。複数の炉で同じように仕事を処理できれば、空きのある炉へ分担できます。':
   '両方とも受付を担当できる設計なら、一方が停止しても、残る炉が新しく来た仕事を始められます。',
 ]};
}

export function runOwnerRead(choice){
 if(choice.length!==1)return oneCard;
 const [before,after]=coherentLineTrace(ownerReadOperations);
 return {ok:choice[0]===1,lines:[
  '炉1が書いた直後。'+forgeCacheReport(before),
  '炉2の読取り後。'+forgeCacheReport(after),
  '炉2は更新した炉1から '+after.read+' を受け取ります。この模型では主記憶にも書き戻し、両炉の写しは共有状態になります。',
  cacheLegend,
 ]};
}

export function runInvalidateWrite(choice){
 if(choice.length!==1)return oneCard;
 const result=coherentLineTrace([...writeOperations,['read','A']]);
 return {ok:choice[0]===1,lines:[
  '炉2が7を書いた直後。'+forgeCacheReport(result.at(-2)),
  '炉1の読取り後。'+forgeCacheReport(result.at(-1)),
  '書く前に他の炉の写しを無効にします。無効な写しからは読めないので、炉1が次に受け取る値は '+result.at(-1).read+' です。',
  cacheLegend,
 ]};
}

export function runEviction(choice){
 if(choice.length!==1)return oneCard;
 const result=coherentLineTrace([...writeOperations,['evict','B'],['read','A']]);
 return {ok:choice[0]===0,lines:[
  '炉2の写しを外した後。'+forgeCacheReport(result.at(-2)),
  '炉1は主記憶から '+result.at(-1).read+' を読みます。',
  '更新された唯一の写しを外すときは、最新の値を失わないように主記憶に書き戻します。',
  cacheLegend,
 ]};
}
