import test from 'node:test';
import assert from 'node:assert/strict';
import {physicalAccessEquivalentTasks} from '../src/workshop-make-one-workshop-exhibit-operable-from-seated-or-standing-positions.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=physicalAccessEquivalentTasks;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0]);
 assert.deepEqual(trials.reach.run([trials.reach.answer].flat()).plot.rows.map(r=>r[2]),["橋の向きを変える","同じ向きへ変える","同じ模型を選び、回し、止める"]);
 assert.deepEqual(trials.evaluate.run([trials.evaluate.answer].flat()).plot.rows.map(r=>r[2]),["選択が明確で同じ模型を開く","停止でき、作業を続けられる","操作のどこで、どんな補助が要ったか"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-make-one-workshop-exhibit-operable-from-seated-or-standing-positions';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-git-sep')?.available.includes(id)??false;
 assert.equal(visible(["workshop-connect-workshop-objects-by-the-link-that-fits-their-location"]),false);
 assert.equal(visible(["workshop-build-a-network-plan-for-a-token-dispenser-and-handle-a-lost-confirmation"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(physicalAccessEquivalentTasks).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
