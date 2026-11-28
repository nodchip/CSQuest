import {createSchedule,runJob} from './scheduling.js';
import {osCostMetrics} from './os-tradeoff.js';
import {createStarvationTrial,starvationStep,starvationNext} from './starvation.js';

const completion={
 caption:'同時に届いた同じ三つの仕事。切替えには時間がかからないとする',
 columns:['方式','最も長い初回の待ち','Aが終わる時刻','Cが終わる時刻','すべて終わる時刻'],
 rows:[['fcfs','先着順'],['rr','一拍ずつ順を回す']].map(([policy,label])=>{
  let state=createSchedule(policy);
  while(!state.done)state=runJob(state,state.queue[0]);
  return [label,String(Math.max(...Object.values(state.firstRun))),String(state.completion.A),String(state.completion.C),String(state.time)];
 }),
};
const costs={
 caption:'急ぎの仕事は時刻1に到着。中断と再開にそれぞれ同じ費用がかかる',
 columns:['一回の切替え費用','先の仕事を続けた場合の急ぎの終了','中断した場合の急ぎの終了','中断した場合の全体の終了'],
 rows:[0,1,2,3].map(cost=>{
  const {finish,interrupt}=osCostMetrics(cost);
  return [String(cost),String(finish.urgentCompletion),String(interrupt.urgentCompletion),String(interrupt.total)];
 }),
};
const pressure={
 caption:'急ぎの仕事が毎拍追加される。古い修理は一拍必要',
 columns:['方式','観察した五拍の担当','修理の扱い','待ちに残った急ぎの件数'],
 rows:[['fixed','固定優先度'],['aging','待ち時間で優先度を上げる']].map(([mode,label])=>{
  let state=createStarvationTrial(mode);
  while(starvationNext(state))state=starvationStep(state,starvationNext(state));
  return [label,state.history.map(task=>task==='high'?'急':'修').join('・'),state.lowDone?'完了':'未完了',String(state.backlog)];
 }),
};
const fit={
 caption:'何を優先するかに合わせて、比べる指標を選ぶ',
 columns:['工房が守りたいこと','比べる数','表から分かること'],
 rows:[
  ['待つ人に早く順を渡す','最長の初回待ち時間','短い時間で交代すると最長の初回待ちが短くなる例'],
  ['急ぎをすぐ終える','急ぎが終わる時刻','切替えが安ければ途中で順を渡す効果がある'],
  ['後回しの仕事も続ける','未完了と待ち順','待ち時間で優先度を上げると修理も進められる例'],
  ['引き受けた仕事は全体で早く終える','最後の仕事が終わる時刻','途中の切替えで全体の時間が伸びる場合がある'],
 ],
};
function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
export const workshopChooseWhatTheQueueShouldProtectTrials={
 completion:step([
  '順を回すと今回の最初の待ちは短くなりますが、長いAの終了は遅くなります。',
  '順を回すと、全仕事で最初の待ちも終わりも必ず短くなります。',
  '最後が同じ時刻なら、途中で誰が待ったかも同じです。',
 ],0,[
  '一人ずつにいつ順が来るかと、個々の仕事がいつ終わるかを分けました。',
  '今回のAは先着順なら時刻3、順を回す方式では時刻6に終わります。',
  '途中の始まりと各仕事の終了を合わせて比べます。',
 ],completion),
 costs:step([
  '中断すれば費用が何拍あっても、急ぎは必ず先に終わります。',
  '費用が2拍なら急ぎの終了は同じ、3拍なら先の仕事を続ける方が早く終わります。',
  '先の仕事を続ける方式では、中断と再開の費用を毎回払います。',
 ],1,[
  '急ぎを始めるまでに切替えを一度、それから戻るためにもう一度かかります。',
  '途中で切り替える利点がなくなる費用の境目を見つけました。',
  'この模型では、中断してから以前の仕事に戻る場合だけ費用を払います。',
 ],costs),
 pressure:step([
  '固定優先度では観察した五拍の間に、修理が必ず終わります。',
  '修理の優先度を上げると、急ぎの待ちも必ずゼロのままです。',
  '固定優先度で修理は進まず、待ち時間で順位を上げると修理が終わる一方で急ぎが一件待ちます。',
 ],2,[
  '高い優先度の仕事が入り続けるときは、低い仕事が待ち続けます。',
  '同じ一拍で修理をすると、その拍に届いた急ぎは列に残ります。',
  '公平に順を渡す効果と、優先したい仕事が待つ代わりの費用が分かりました。',
 ],pressure),
 fit:step([
  'どの負荷でも最後の終了だけを見て、まったく同じ方式を選びます。',
  '急ぎをいつ終えるか、最初にどれだけ待つか、全体がいつ終わるかを分け、工房の目的で比較します。',
  '目的が違っても、待つ仕事の数や切替えの費用は無視します。',
 ],1,[
  '最後の終了が同じでも、最初に順が来る時刻と急ぎの終了は変わります。',
  '目的ごとの指標と、判断が変わる条件を選べました。',
  '要件によっては、待つ数や切替え費用が方式を選ぶ理由になります。',
 ],fit),
};
