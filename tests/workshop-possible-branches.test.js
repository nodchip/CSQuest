import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopPossibleBranchesTrials} from '../src/workshop-possible-branches.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopPossibleBranchesTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2,1]);
 assert.deepEqual(trials.verified.run([0]).plot.rows.map(r=>r[4]),['計算しない','計算しない','計算しない','10']);
 assert.deepEqual(trials.broken.run([2]).plot.rows.filter(r=>r[4]==='規則違反'),[['なし','あり','0','進む','規則違反']]);
 assert.deepEqual(trials.counter.run([1]).plot.rows.map(r=>r[2]),['これが調べた入力','n は0のまま','n=0で規則違反']);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-possible-branches';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='analysis-tools')?.available.includes(id)??false;
 assert.equal(visible(["workshop-possible-aliases"]),false);
 assert.equal(visible(["workshop-flow-rounds"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopPossibleBranchesTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
