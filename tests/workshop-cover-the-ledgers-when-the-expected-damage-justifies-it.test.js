import test from 'node:test';
import assert from 'node:assert/strict';
import {fogUtilitySelectionCases} from '../src/workshop-cover-the-ledgers-when-the-expected-damage-justifies-it.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=fogUtilitySelectionCases;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2,1]);
 assert.deepEqual(trials.loss.run([trials.loss.answer].flat()).plot.rows.map(r=>r[2]),[4,0,"覆いが湿りを防ぐと仮定"]);
 assert.deepEqual(trials.different.run([trials.different.answer].flat()).plot.rows.map(r=>r[3]),["54/7点","18/7点","乾いていれば損失0"]);
 assert.deepEqual(trials.preference.run([trials.preference.answer].flat()).plot.rows.map(r=>r[1]),["各結果を確率で重み付けした値を比較","これ以上の損失は受けないという条件、または大損を重く扱う効用を設定","確率や損失の見積もりを変えても同じ判断になるか調べる"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-cover-the-ledgers-when-the-expected-damage-justifies-it';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='choose-how-to-represent-and-update-knowledge')?.available.includes(id)??false;
 assert.equal(visible(["workshop-combine-the-bell-and-dew-using-the-fog-as-a-common-cause"]),false);
 assert.equal(visible(["workshop-follow-three-weather-states-through-two-ferry-days"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(fogUtilitySelectionCases).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
