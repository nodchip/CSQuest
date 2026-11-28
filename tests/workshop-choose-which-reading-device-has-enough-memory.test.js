import test from 'node:test';
import assert from 'node:assert/strict';
import {fourMachineCapabilitiesCases} from '../src/workshop-choose-which-reading-device-has-enough-memory.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=fourMachineCapabilitiesCases;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,0,2]);
 assert.deepEqual(trials.suffix.run([trials.suffix.answer].flat()).plot.rows.map(r=>r[3]),["いいえ","いいえ","はい"]);
 assert.deepEqual(trials.stack.run([trials.stack.answer].flat()).plot.rows.map(r=>r[2]),["受理","拒否","拒否"]);
 assert.deepEqual(trials.bounded.run([trials.bounded.answer].flat()).plot.rows.map(r=>r[2]),["受理","拒否","拒否"]);
 assert.deepEqual(trials.unbounded.run([trials.unbounded.answer].flat()).plot.rows.map(r=>r[2]),["空欄に0を写す","1なら同じ二つの状態を繰り返す"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-choose-which-reading-device-has-enough-memory';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='match-a-rule-to-a-machine')?.available.includes(id)??false;
 assert.equal(visible(["workshop-reach-the-far-gate-by-reusing-the-middle-check"]),false);
 assert.equal(visible(["workshop-teach-the-apprentices-how-to-estimate-work"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(fourMachineCapabilitiesCases).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
