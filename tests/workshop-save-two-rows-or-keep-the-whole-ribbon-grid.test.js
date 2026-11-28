import test from 'node:test';
import assert from 'node:assert/strict';
import {ribbonGridStorageCases} from '../src/workshop-save-two-rows-or-keep-the-whole-ribbon-grid.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=ribbonGridStorageCases;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2,1]);
 assert.deepEqual(trials.pattern.run([trials.pattern.answer].flat()).plot.rows.map(r=>r[1]),["A B A C","B A A C","A A C、B A C",3]);
 assert.deepEqual(trials.storage.run([trials.storage.answer].flat()).plot.rows.map(r=>r[3]),["できる","途中の行が残っていない"]);
 assert.deepEqual(trials.rebuild.run([trials.rebuild.answer].flat()).plot.rows.map(r=>r[2]),["二行で計算","全表からたどる","過去の行の再計算などを検討"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-save-two-rows-or-keep-the-whole-ribbon-grid';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='compare-the-cost-of-solving-the-problem')?.available.includes(id)??false;
 assert.equal(visible(["workshop-count-the-search-when-some-orders-are-missing"]),false);
 assert.equal(visible(["workshop-time-the-same-archive-queries-at-two-scales"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(ribbonGridStorageCases).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
