import {freeRtosModes,freeRtosStep,freeRtosTrial} from './freertos-preemption.js';
import {memoryStep,memoryTrial} from './realtime-memory.js';
import {rescueAct,rescueCreate} from './realtime-rescue.js';
import {watchdogFinished,watchdogStep,watchdogTrial} from './watchdog-recovery.js';

export const reserveMemoryCards=['合図が来てから必要な頁を読み込む','先に頁を読み、外されないように必要な頁だけを固定する','先に頁を読むが、ほかの仕事に同じ枠を譲ってもよい'];
export const diskReservationCards=['記録の書込みを先に始め、書込みが終わってから急ぎの入力を読む','先に必要な入力を読み、急がない書込みは後で進める','書込みを先に始め、急ぎの入力が届いたら装置をすぐ取り上げる'];
export const watchdogTimeoutCards=['最後の進捗から３刻','最後の進捗から５刻','見張りを使わず、停止した係から自分で知らせてもらう'];
export const watchdogProgressCards=['見張りが動くたびに、仕事が進んだことにする','仕事が進んだ確認が届いたときだけ時計を戻す','仕事が止まっていても、いつも時計を戻す'];
export const safeOutputCards=['前の「準備できた」という灯をともし続ける','状況を確認できない間は「確認中」に切り替える','予定どおりなら「準備できた」と推測して表示する'];
export const checkedRestartCards=['再起動した瞬間に、以前の表示を使う','設定を読み直したら、新しい確認が届く前に表示を戻す','設定と新しく届いた確認の両方を確かめてから表示を戻す'];
export const rtosPreemptCards=['優先度の高い仕事が実行可能になったら、今の仕事から切り替える','低い優先度の仕事は、終わるまで炉を譲らない','１刻の時計を外し、すべての仕事を到着順に続ける'];
export const recoveryPairCards=['頁を固定し、高い優先度の仕事へ途中で切り替える','頁だけを固定し、進行中の仕事は途中で譲らない','高い優先度へ切り替えるが、必要な頁は合図の後に読む'];

const oneCard={ok:false,lines:['試す札を１枚選びましょう。']};
export function realtimeMemoryTrials(){
 return [[],['load','lock'],['load']].map(setup=>{
  const state=memoryTrial();
  for(const action of [...setup,'pressure','release','run'])memoryStep(state,action);
  return state;
 });
}

export function timelyDiskJobs(method){
 const release=1,readTime=1,workTime=1,writeTime=3;
 const early=method===1;
 const readStarts=early?0:writeTime;
 const writeStarts=early?readTime:0;
 return {readStarts,writeStarts,writeEnds:writeStarts+writeTime,finish:Math.max(release,readStarts+readTime)+workTime};
}

export function recoveryWatchdog(scene){
 const trial=watchdogTrial();
 while(!watchdogFinished(trial))watchdogStep(scene,trial);
 return {time:trial.time,reset:trial.reset,progress:trial.progress};
}

export function recoveryDisplay(method){
 const conditions={known:true,config:true};
 const events=[
  ['確認が途絶える',()=>{conditions.known=false;}],
  ['再起動する',()=>{conditions.config=false;}],
  ['設定を確認する',()=>{conditions.config=true;}],
  ['新しい確認が届く',()=>{conditions.known=true;}],
 ];
 return events.map(([event,update],index)=>{
  update();
  const ready=[
   true,
   conditions.known&&conditions.config,
   index>=2 && conditions.config,
  ][method];
  return {event,status:ready?'準備できた':'確認中'};
 });
}

export function recoveryRtosTrials(){
 return freeRtosModes.map(mode=>{
  const state=freeRtosTrial();
  for(let tick=0;tick<5;tick++){
   if(mode==='yield'&&tick===2)freeRtosStep(state,mode,'yield');
   freeRtosStep(state,mode,'tick');
  }
  return state;
 });
}

export function recoveryCombination(){
 return [['preempt',true],['cooperative',true],['preempt',false],['cooperative',false]].map(([policy,pin])=>{
  const state=rescueCreate();
  rescueAct(state,{type:'policy',value:policy});
  rescueAct(state,{type:'pin',value:pin});
  for(let tick=0;tick<12 && state.run.finished===null;tick++)rescueAct(state,{type:'tick'});
  return {policy,pin,finish:state.run.finished,met:state.succeeded};
 });
}

export function runForgeReserveMemory(choice){
 if(choice.length!==1)return oneCard;
 const cases=realtimeMemoryTrials();
 return {ok:choice[0]===1,lines:[
  ...cases.map((result,index)=>reserveMemoryCards[index]+'。準備 '+result.preparation+
   ' 刻、合図から完了まで '+result.response+' 刻。'),
  '準備で頁を読んでも、そのあと枠が足りなくなると外されることがあります。先に必要な頁を読み、固定できれば、合図後の読込みを省けます。',
  '固定した枠は、ほかの仕事のために明け渡せません。急ぎの処理で使う頁の範囲を決めます。',
 ]};
}

export function runForgeReserveDisk(choice){
 if(choice.length!==1)return oneCard;
 const plan=timelyDiskJobs(choice[0]);
 return {ok:choice[0]===1,lines:[
  '入力を読み始める時刻 '+plan.readStarts+'。記録の書込みは '+plan.writeStarts+' から '+plan.writeEnds+' まで。',
  '入力を使う仕事の完了は時刻 '+plan.finish+'。入力を先に用意すれば時刻２、書込みを先にすると時刻５です。',
  'この装置では、実行中の書込みが終わるまで次の読取りを開始できません。期限に必要な入力が事前に分かれば、装置を使う順を用意できます。',
 ]};
}

export function runForgeWatchdogTimeout(choice){
 if(choice.length!==1)return oneCard;
 const [slow3,slow5,stalled5]=['slow3','slow5','stalled5'].map(recoveryWatchdog);
 return {ok:choice[0]===1,lines:[
  '正常でも４刻かかる仕事を３刻で監視すると、時刻 '+slow3.time+' に再起動を始めてしまいます。',
  '５刻の設定なら、時刻４に進捗が来る仕事は '+(slow5.reset?'再起動する':'続けられる')+'。',
  '本当に止まっているときは、時刻 '+stalled5.time+' に再起動を始めます。再起動完了にかかる時間は別に見込みます。',
 ]};
}

export function runForgeWatchdogProgress(choice){
 if(choice.length!==1)return oneCard;
 const blind=recoveryWatchdog('blind'),stalled=recoveryWatchdog('stalled3');
 return {ok:choice[0]===1,lines:[
  '見張り自身が毎刻時計を戻す場合。仕事の進捗 '+blind.progress+'、'+blind.time+'刻まで再起動 '+(blind.reset?'あり':'なし')+'。',
  '仕事の確認を受け取った場合だけ戻すと、確認が途絶えて '+stalled.time+' 刻で停止に気付きます。',
  '見張りの時計と、監視される仕事の進捗を区別します。',
 ]};
}

export function runForgeSafeOutput(choice){
 if(choice.length!==1)return oneCard;
 const output=recoveryDisplay(choice[0]===1?1:0)[0];
 return {ok:choice[0]===1,lines:[
  output.event+'。表示は「'+output.status+'」。',
  '確認が取れないときは、使う人が分かるように状態を「確認中」に変えます。以前の「準備できた」が残ると、受け取る人は今も使えると考えます。',
  '停止した仕事と別に表示を切り替える仕組みを用意すると、仕事が止まっていても状態を知らせられます。',
 ]};
}

export function runForgeCheckedRestart(choice){
 if(choice.length!==1)return oneCard;
 const [method]=choice,statuses=recoveryDisplay([0,2,1][method]);
 return {ok:method===2,lines:[
  ...statuses.map(({event,status})=>event+'。表示「'+status+'」。'),
  '再起動すると、以前の表示を作った根拠は改めて確認します。次に使う設定と、新しい合図がそろったら準備できたと知らせます。',
 ]};
}

export function runForgeRtos(choice){
 if(choice.length!==1)return oneCard;
 const [preempted,cooperative,yielded]=recoveryRtosTrials();
 return {ok:choice[0]===0,lines:[
  'FreeRTOS の模型。プリエンプションありでは時刻 '+preempted.highFinished+' に急ぎの仕事が終わります。',
  '協調方式で進行中の仕事が譲らない場合は時刻 '+cooperative.highFinished+
   '。時刻２で自発的に譲った場合は時刻 '+yielded.highFinished+' に終わります。',
  '設定の configUSE_PREEMPTION で切替え方式を選べます。協調方式では、実行中の仕事が taskYIELD() で譲るか、待つ状態に移ったときなどに切り替わります。',
 ]};
}

export function runForgeRecoveryPair(choice){
 if(choice.length!==1)return oneCard;
 const results=recoveryCombination(),selected=results[choice[0]];
 return {ok:selected.met,lines:[
  '選んだ組合せの完了は時刻 '+selected.finish+'。期限は時刻４です。',
  ...results.map(result=>(result.pin?'頁を固定':'頁を読み直す')+'、'+
   (result.policy==='preempt'?'途中で交代':'途中で譲らない')+'。時刻 '+result.finish+' に完了。'),
  '急ぎの仕事に割り当てる CPU の時刻と、必要な頁が手元に届く時刻を両方確かめます。',
 ]};
}
