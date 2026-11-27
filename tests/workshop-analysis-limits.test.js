import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopAnalysisLimitsTrials} from '../src/workshop-analysis-limits.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopAnalysisLimitsTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[2,0,[1,2,0],1]);
 assert.deepEqual(trials.trace.run([2]).plot.rows.map(r=>r.slice(1)),[['受理','正常に終わる'],['拒否','正常に終わる'],['拒否','型の誤り'],['拒否','回り続ける']]);
 assert.deepEqual(trials.order.run([1,2,0]).plot.rows.map(r=>r[2]),['到達する','到達しない']);
 assert.equal(trials.order.run([0,1,2]).ok,false);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-analysis-limits';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='type-reasoning')?.available.includes(id)??false;
 assert.equal(visible(["workshop-types-in-use"]),false);
 assert.equal(visible(["workshop-type-rules"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopAnalysisLimitsTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
