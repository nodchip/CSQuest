import {contextSwitchStep,createContextSwitch,switchSteps} from './context-switch.js';
import {createPageTrial,processPageCases,processPageStep} from './process-pages.js';
import {processThreadReplay,processThreadSequence} from './process-thread-choice.js';
import {createReadyQueue,readyQueueStep} from './ready-queue.js';
import {roleReplay,roleSequence} from './scheduler-roles.js';

export const waitingTaskCards=['A を材料待ちに移し、B を次に動かせるようにする','A を実行中のまま置き、B と C も材料を待つ','A を完了として記録し、戻っても受け付けない'];
export const sliceTaskCards=['材料を待っている A を先に動かす','B を実行待ちの末尾に戻し、C を次に動かす','B の作業を完了として記録する'];
export const wakeTaskCards=['材料が届いたら A の作業も完了とする','A を材料待ちから実行待ちの末尾に移す','A は材料待ちのまま、C が終わるまで通知を調べない'];
export const contextRestoreCards=['保存した記録を使わず、A を最初から動かす','A の次の命令番号とレジスタの値を復元する','今の B の命令番号とレジスタを A のものとして使う'];
export const protectedPageCards=['番号が同じなので、B も７を読む','別々の番地表で B は別の枠につながり、０を読む','B が読むごとに A の枠を勝手に選んでよい'];
export const threadPurposeCards=['同じプロセスの２つのスレッドで記録を使う','別々のプロセスにし、記録は交換しない','別々のプロセスで、必要な値だけをメッセージで送る'];
export const schedulerRoleCards=[
 '長期が受付、短期が実行、中期が退避と復帰、I/O が装置への要求を選ぶ',
 '長期が実行、短期が退避と復帰、中期が装置への要求、I/O が受付を選ぶ',
 '長期が装置への要求、短期が受付、中期が実行、I/O が退避と復帰を選ぶ',
];

const oneCard={ok:false,lines:['試す札を１枚選びましょう。']};
const joinIds=ids=>ids.join('・')||'なし';

export function taskQueueSnapshots(){
 let state=createReadyQueue();
 const transition=(action,choice)=>{state=readyQueueStep(state,action,choice);return state;};
 transition('dispatch','A');
 const blocked=transition('run');
 transition('dispatch','B');
 const sliced=transition('run');
 const signaled=transition('wake');
 transition('dispatch','C');
 const finished=transition('run');
 return {blocked,sliced,signaled,finished};
}

export function runForgeTaskQueue(choice,phase){
 if(choice.length!==1)return oneCard;
 const snapshots=taskQueueSnapshots(),state=snapshots[phase];
 const descriptions={
  blocked:'A は材料を使う次の作業を始められません。準備できている B、C は先に炉を使えます。',
  sliced:'B は残りの作業があるので待ち列の後ろへ戻ります。先に待っていた C を次に選びます。',
  signaled:'材料が届くと A は実行できるようになり、待ち列に戻ります。残りの作業をしてから完了します。',
 };
 return {ok:choice[0]===(phase==='blocked'?0:1),lines:[
  '実行待ち　'+joinIds(state.ready)+'。材料待ち　'+joinIds(state.waiting)+'。完了　'+joinIds(state.finished)+'。',
  descriptions[phase],
  '実行待ちの列は CPU が空いたときに先頭を選びます。装置を待つ仕事は、通知が来るまで装置の待ち列で管理します。',
 ]};
}

export function forgeContextSnapshots(){
 let state=createContextSwitch();
 return switchSteps.map(action=>{
  const name=action==='restoreA'?'A':action==='restoreB'?'B':null;
  state=contextSwitchStep(state,action,name);
  return {action,state};
 });
}

export function runForgeContextRestore(choice){
 if(choice.length!==1)return oneCard;
 const states=forgeContextSnapshots();
 const saved=states.find(step=>step.action==='save').state.saved.A;
 const restored=states.find(step=>step.action==='restoreA').state.cpu;
 const after=states.at(-1).state.cpu;
 return {ok:choice[0]===1,lines:[
  'A を中断した時点で、次の命令番号 '+saved.pc+'、レジスタ '+saved.value+' を保存しました。',
  'その間は B の命令を進めます。A の番になったら、命令番号 '+restored.pc+'、レジスタ '+restored.value+' から再開します。',
  'A が次の命令を実行すると、命令番号 '+after.pc+'、レジスタ '+after.value+' になりました。',
  '時間切れの割込みで OS が制御を取り戻し、次の仕事を選びます。各仕事の実行位置と値は、その仕事の記録に保存します。',
 ]};
}

export function forgeTaskMemory(){
 return ['private','shared'].map(type=>{
  const {a:aFrame,b:bFrame}=processPageCases[type];
  const written=processPageStep(createPageTrial(type),'a-write');
  const read=processPageStep(written,'b-read',written.frames[bFrame]);
  return {aFrame,bFrame,value:read.history.at(-1)[1]};
 });
}

export function runForgeProtectedPages(choice){
 if(choice.length!==1)return oneCard;
 const [separate,shared]=forgeTaskMemory();
 return {ok:choice[0]===1,lines:[
  '別々に割り当てたとき。A の頁０は物理枠 '+separate.aFrame+'、B の頁０は物理枠 '+separate.bFrame+
   '。A が７を書いても、B が読む値は '+separate.value+'。',
  'OS が同じ物理枠 '+shared.aFrame+' を共有させたとき。B が読む値は '+shared.value+'。',
  '保護された番地表がプロセスごとにあるので、同じ頁番号でも枠は別にできます。同じプロセスのスレッド同士は番地空間を共有します。',
 ]};
}

export function runForgeThreadPurpose(choice,expected){
 if(choice.length!==1)return oneCard;
 const [method]=choice,type=['threads','separate','message'][method];
 const {reads}=processThreadReplay(type,processThreadSequence(type));
 return {ok:method===expected,lines:[
  'B が最初に読む値は '+reads[0]+'。決めた受渡しの後は '+reads[1]+'。A のプロセスが終了した後は '+
   (reads[2]===null?'B も終了':'B が '+reads[2]+' を読める')+'。',
  '同じプロセスのスレッドはデータを共有します。命令位置・レジスタ・作業中の呼出しを置くスタックはそれぞれ持ちます。',
  '別のプロセスにすると終了の影響を分けられます。必要な更新はメッセージで送れます。同じデータを複数の作業が更新するなら、共有していても順番の調整が必要です。',
 ]};
}

export function runForgeSchedulerRoles(choice){
 if(choice.length!==1)return oneCard;
 const sequence=roleSequence('arrival');
 const newTask=roleReplay('arrival',sequence.slice(0,1));
 const running=roleReplay('arrival',sequence.slice(0,2));
 const suspended=roleReplay('arrival',sequence.slice(0,4));
 const pending=roleReplay('arrival',sequence.slice(0,7));
 const served=roleReplay('arrival',sequence.slice(0,8));
 const resumed=roleReplay('arrival',sequence.slice(0,10));
 return {ok:choice[0]===0,lines:[
  '長期。A を受け付けると '+newTask.A+'。',
  '短期。実行待ちから A を選ぶと '+running.A+'。',
  '中期。材料を待つ A を '+suspended.A+' にし、装置の処理が済んだ後に復帰させると '+resumed.A+'。',
  'I/O。装置待ち '+joinIds(pending.pending)+' から先に A を処理し、残るのは '+joinIds(served.pending)+'。',
  '新しい仕事の受付、次に CPU に載せる仕事、退避と復帰、装置への要求は、それぞれ別の判断です。',
 ]};
}
