import test from 'node:test';
import assert from 'node:assert/strict';
import {WorkshopGatedExperts} from '../src/workshop-combine-specialists-with-a-gate-and-check-its-routing.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=WorkshopGatedExperts;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,0]);
 assert.deepEqual(trials.models.run([trials.models.answer].flat()).plot.rows.map(r=>r[2]),["0.8","0.2"]);
 assert.deepEqual(trials.mix.run([trials.mix.answer].flat()).plot.rows.map(r=>r[2]),["3/4","1/4"]);
 assert.deepEqual(trials.drift.run([trials.drift.answer].flat()).plot.rows.map(r=>r[2]),["状況別のゲートの割当と誤り","同じ重みの方式との違いも調べる"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-combine-specialists-with-a-gate-and-check-its-routing';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-ai-machine-learning')?.available.includes(id)??false;
 assert.equal(visible(["workshop-infer-a-hidden-cause-and-compare-two-probabilistic-graph-types"]),false);
 assert.equal(visible(["workshop-rank-linked-notices-and-spread-partial-labels-without-guessing-isolated-points"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(WorkshopGatedExperts).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
