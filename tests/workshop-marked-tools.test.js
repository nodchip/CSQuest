import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopMarkedToolsTrials} from '../src/workshop-marked-tools.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopMarkedToolsTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2]);
 assert.deepEqual(trials.marks.run([1]).plot.rows.map(r=>r.slice(2)),[['本体:write','記録:write → 本体:write'],['本体:repair','記録:repair → 本体:repair'],['本体:read','本体:read']]);
 assert.equal(trials.changes.run([2]).plot.rows[2][2],'記録なし');
 assert.equal(trials.alternatives.run([0]).plot.rows[2][0],'IDE のリファクタリング');
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-marked-tools';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='aspect-tools')?.available.includes(id)??false;
 assert.equal(visible(["workshop-advice-paths"]),false);
 assert.equal(visible(["workshop-woven-records"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(workshopMarkedToolsTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
