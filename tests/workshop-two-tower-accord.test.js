import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopTwoTowerAccordTrials} from '../src/workshop-two-tower-accord.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopTwoTowerAccordTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2,1]);
 assert.deepEqual(trials.votes.run([1]).plot.rows.map(r=>r[2]),['合意を確定できない','合意できた']);
 assert.deepEqual(trials.promote.run([0]).plot.rows.map(r=>r.slice(0,2)),[['B','番号1、琥珀'],['C','なし'],['選び直す値','受理の中で番号が最大']]);
 assert.deepEqual(trials.retries.run([2]).plot.rows.map(r=>r[2]),['番号1を拒否','琥珀を合意','提案を決めず待つ']);
 assert.deepEqual(trials.highest.run([1]).plot.rows.map(r=>r[2]),['琥珀','赤','青']);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-two-tower-accord';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='parallel-work')?.available.includes(id)??false;
 assert.equal(visible(["workshop-ordered-crafts"]),false);
 assert.equal(visible(["workshop-quiet-relays"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopTwoTowerAccordTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
