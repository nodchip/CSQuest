import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopDelayedDecisionsTrials} from '../src/workshop-delayed-decisions.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopDelayedDecisionsTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2]);
 assert.deepEqual(trials.timing.run([trials.timing.answer].flat()).plot.rows.map(r=>r[1]),["点灯 → 消灯を試す","点灯","消灯を試す"]);
 assert.deepEqual(trials.unused.run([trials.unused.answer].flat()).plot.rows.map(r=>r[2]),["予備の仕掛けがまだ外れている","灯った"]);
 assert.deepEqual(trials.streams.run([trials.streams.answer].flat()).plot.rows.map(r=>r[1]),["2、4","2、4、6","2、4、6、8、10"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-delayed-decisions';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='language-choices')?.available.includes(id)??false;
 assert.equal(visible(["workshop-defined-rounds"]),false);
 assert.equal(visible(["workshop-expression-rules"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(workshopDelayedDecisionsTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
