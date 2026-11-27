import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopLockEvidenceTrials} from '../src/workshop-lock-evidence.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopLockEvidenceTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[[0,2],1,0]);
 assert.deepEqual(trials.traces.run([0,2]).plot.rows.map(r=>r.at(-1)),['あり','なし','あり','なし']);
 assert.equal(trials.traces.run([2]).ok,false);
 assert.match(trials.handoff.run([1]).plot.rows[0][2],/先に完了/);
 assert.deepEqual(trials.tool.run([0]).plot.rows.map(r=>r[1]),['なし','あり']);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-lock-evidence';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='analysis-tools')?.available.includes(id)??false;
 assert.equal(visible(["workshop-intervening-calls"]),false);
 assert.equal(visible(["workshop-independent-iterations"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(workshopLockEvidenceTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
