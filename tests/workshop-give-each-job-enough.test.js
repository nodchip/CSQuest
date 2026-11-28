import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopGiveEachJobEnoughTrials} from '../src/workshop-give-each-job-enough.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopGiveEachJobEnoughTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,2,0,1]);
 assert.deepEqual(trials.resources.run([trials.resources.answer].flat()).plot.rows.map(r=>r[0]),["CPU","主記憶","記憶装置","通信帯域"]);
 assert.deepEqual(trials.attempts.run([trials.attempts.answer].flat()).plot.rows.map(r=>r[5]),["主記憶","なし","通信帯域","なし"]);
 assert.deepEqual(trials.schedules.run([trials.schedules.answer].flat()).plot.rows.map(r=>r[1]),["主記憶6、工房の空き5","この拍の帯域4、工房の空き3","保存領域4、工房の空き7"]);
 assert.deepEqual(trials.release.run([trials.release.answer].flat()).plot.rows.map(r=>r[3]),["作った台帳の分が残る","片付けた領域が空く"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-give-each-job-enough';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='shared-workshop-resources')?.available.includes(id)??false;
 assert.equal(visible(["workshop-count-the-same-panels"]),false);
 assert.equal(visible(["workshop-four-orders-at-the-counters"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopGiveEachJobEnoughTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
