import test from 'node:test';
import assert from 'node:assert/strict';
import {matchingWorkBoundsCases} from '../src/workshop-put-a-ceiling-and-a-floor-on-work.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=matchingWorkBoundsCases;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,0]);
 assert.deepEqual(trials.upper.run([trials.upper.answer].flat()).plot.rows.map(r=>r[3]),[12,48,192,768]);
 assert.deepEqual(trials.tight.run([trials.tight.answer].flat()).plot.rows.map(r=>r[2]),["上の定数 c = 12","下の定数 c = 3","下は3、上は12、n ≥ 1"]);
 assert.deepEqual(trials.memory.run([trials.memory.answer].flat()).plot.rows.map(r=>r[2]),["12n²（n ≥ 1）","7n（n ≥ 1）"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-put-a-ceiling-and-a-floor-on-work';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='compare-the-cost-of-solving-the-problem')?.available.includes(id)??false;
 assert.equal(visible(["workshop-time-the-same-archive-queries-at-two-scales"]),false);
 assert.equal(visible(["workshop-save-two-rows-or-keep-the-whole-ribbon-grid"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(matchingWorkBoundsCases).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
