import test from 'node:test';
import assert from 'node:assert/strict';
import {stopSpeculativeSearches} from '../src/workshop-stop-the-other-searches-after-finding-the-right-part.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=stopSpeculativeSearches;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,2]);
 assert.deepEqual(trials.select.run([trials.select.answer].flat()).plot.rows.map(r=>r[1]),["条件に合う部品を見つけた","まだ探している","まだ探している"]);
 assert.deepEqual(trials.cancel.run([trials.cancel.answer].flat()).plot.rows.map(r=>r[1]),["片づけの完了を待つ","安全に止められる地点で止める","返してから終了する"]);
 assert.deepEqual(trials.observable.run([trials.observable.answer].flat()).plot.rows.map(r=>r[1]),["結果を使わず片づけられる","中止しても変わった値が残ることがある"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-stop-the-other-searches-after-finding-the-right-part';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='coordinate-the-workshops-parallel-activities')?.available.includes(id)??false;
 assert.equal(visible(["workshop-start-the-next-job-with-its-own-results-and-order"]),false);
 assert.equal(visible(["workshop-agree-on-a-clock-reading-and-check-the-delays"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(stopSpeculativeSearches).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
