import test from 'node:test';
import assert from 'node:assert/strict';
import {embeddedRamBudget} from '../src/workshop-fit-two-sampling-buffers-and-stack-headroom-into-a-small-controller.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=embeddedRamBudget;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["２×64×２バイト","256＋512バイト","2,048バイト"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["２×512×２＝2,048バイト","状態と作業の768バイトがさらに必要","必要な分だけ取り、処理の間隔と最悪時間を確かめる"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-fit-two-sampling-buffers-and-stack-headroom-into-a-small-controller';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-spd-embedded')?.available.includes(id)??false;
 assert.equal(visible(["workshop-make-a-model-cart-stop-and-communicate-its-state-when-people-share-the-path"]),false);
 assert.equal(visible(["workshop-distinguish-embedded-tasks-by-purpose-resource-budget-and-deadline"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(embeddedRamBudget).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
