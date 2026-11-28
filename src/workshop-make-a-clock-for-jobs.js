import {createSchedule,runJob} from './scheduling.js';
import {createStarvationTrial,starvationStep,starvationNext} from './starvation.js';
import {osCostMetrics} from './os-tradeoff.js';

function schedule(policy){
 let state=createSchedule(policy);
 while(!state.done)state=runJob(state,state.queue[0]);
 return state;
}
const fcfs=schedule('fcfs');
const rr=schedule('rr');
const queue={
 caption:'同時に到着した仕事。Aは3拍、Bは2拍、Cは1拍',
 columns:['方式','各拍の担当','各仕事が最初に使う時刻 A/B/C'],
 rows:[['先着順',fcfs.history.join('・'),[fcfs.firstRun.A,fcfs.firstRun.B,fcfs.firstRun.C].join(' / ')],
  ['ラウンドロビン',rr.history.join('・'),[rr.firstRun.A,rr.firstRun.B,rr.firstRun.C].join(' / ')]],
};
const metrics={
 caption:'同じ六拍の仕事で、終わり方を比べる',
 columns:['方式','Aの終了','Bの終了','Cの終了','最後まで'],
 rows:[['先着順',fcfs],['ラウンドロビン',rr]].map(([name,state])=>[
  name,String(state.completion.A),String(state.completion.B),String(state.completion.C),String(state.time),
 ]),
};
function priority(mode){
 let state=createStarvationTrial(mode);
 while(starvationNext(state))state=starvationStep(state,starvationNext(state));
 return state;
}
const priorityRows=[['fixed','固定優先度'],['aging','待ち時間で優先度を上げる']].map(([mode,label])=>{
 const state=priority(mode);
 const at=state.history.indexOf('low');
 return [label,at===-1?'観察した5拍ではなし':(at+1)+'拍',String(state.backlog)];
});
const urgency={
 caption:'毎拍急ぎの知らせが来て、以前から修理が待っている',
 columns:['方式','修理が終わる時刻','5拍後に残った急ぎの知らせ'],
 rows:priorityRows,
};
const interruption={
 caption:'急ぎの知らせが時刻1に届く。切替え費用は毎回1拍',
 columns:['方式','急ぎの知らせが終わる時刻','作業すべてが終わる時刻'],
 rows:Object.entries(osCostMetrics(1)).map(([mode,result])=>[
  mode==='finish'?'今の仕事を最後まで続ける':'途中で切り替えて後で再開する',
  String(result.urgentCompletion),String(result.total),
 ]),
};
const buildCards=['先頭の仕事を一拍だけ進める','未完了なら最後に並べ直す','今の待ち列から先頭を取る'];
const buildOrder=[2,0,1];
function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
export const workshopMakeAClockForJobsTrials={
 queue:step([
  '先着順では、一つの仕事が終わってから次へ進むので、Cが初めて使うのは時刻5です。',
  '先着順では、未完了の仕事を一拍ずつ後ろへ戻すので、Cは時刻2から使えます。',
  '先着順なら、最後に来たCが必ず最初です。',
 ],0,[
  '先着順で並ぶと、短いCも前の仕事が終わるまで待つと分かりました。',
  '一拍ごとに順を渡すのは今回のラウンドロビンです。',
  '同時刻に入っても、並んだ順がA、B、Cという設定です。',
 ],queue),
 build:{
  choices:buildCards,
  answer:buildOrder,
  run(selected){
   const ok=selected.length===buildOrder.length&&buildOrder.every((card,index)=>card===selected[index]);
   return {ok,lines:[ok?'一拍ごとに順を渡す規則で、Cが時刻3で完了しました。':'先頭を取り、それを進めてから、残りがあれば列に戻します。'],plot:metrics};
  },
 },
 urgency:step([
  '急ぎを毎回優先しても、修理はどの時刻でも最初に終わります。',
  '後から来た急ぎの知らせを増やすと、修理が自動で早く終わります。',
  '待っている修理の優先度を上げると、順番が来ます。その間に急ぎの知らせを一件待たせます。',
 ],2,[
  '急ぎが続く条件では、固定優先度の間は修理が後回しになります。',
  '急ぎの知らせが来ても、修理の優先度が上がらない限り順は変わりません。',
  '優先度を上げると、待ち続ける仕事に順を渡せると分かりました。',
 ],urgency),
 interruption:step([
  '今の仕事を続けても急ぎに取り替えても、急ぎの知らせは同じ時刻に終わります。',
  '途中で切り替えると急ぎは時刻3で終わり、切替えを二回するため全体は時刻6までかかります。',
  '急ぎの知らせへ途中で切り替えても、中断された元の仕事の残りは消えます。',
 ],1,[
  '時刻1で知らせが到着し、切り替えて先に終える場合と文を待たせる場合の終了を比べます。',
  '中断で急ぎの応答を早めることと、全体にかかる時間の違いを確認しました。',
  '中断した仕事は、切り替えてから元に戻って残りを進めます。',
 ],interruption),
};
