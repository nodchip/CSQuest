import test from 'node:test';
import assert from 'node:assert/strict';
import {moderateAndSignalInVirtualGathering} from '../src/workshop-coordinate-a-shared-gathering-with-text-and-avatar-gestures.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=moderateAndSignalInVirtualGathering;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["事情を他の人に漏らさず相談したい","規則と記録に沿って状況を確認したい","決定の理由と見直してもらう方法を知りたい"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["アバターの指す方向と文字","方向を伝える文と現在の場所","接続する前の合図は見えない"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-coordinate-a-shared-gathering-with-text-and-avatar-gestures';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-hci-user')?.available.includes(id)??false;
 assert.equal(visible(["workshop-combine-live-and-recorded-notices-with-a-paper-copy"]),false);
 assert.equal(visible(["workshop-find-a-relay-gap-and-coordinate-edits-from-two-villages"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(moderateAndSignalInVirtualGathering).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
