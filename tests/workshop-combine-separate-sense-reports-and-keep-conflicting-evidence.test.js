import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {SensoryModuleReports} from '../src/workshop-combine-separate-sense-reports-and-keep-conflicting-evidence.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=SensoryModuleReports;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2,1]);
 assert.deepEqual(trials.smell.run([trials.smell.answer].flat()).plot.rows.map(r=>r[2]),["弱","弱","強"]);
 assert.deepEqual(trials.modules.run([trials.modules.answer].flat()).plot.rows.map(r=>r[2]),["丸いと報告","柔らかいと報告","丸くて柔らかいなら布の包み"]);
 assert.deepEqual(trials.failure.run([trials.failure.answer].flat()).plot.rows.map(r=>r[2]),["形の条件は保留","硬さの報告は使える"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-combine-separate-sense-reports-and-keep-conflicting-evidence';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-ai-vision')?.available.includes(id)??false;
 assert.equal(visible(["workshop-hear-an-event-read-spoken-words-and-recognize-a-voice-separately"]),false);
 assert.equal(visible(["workshop-draw-a-touch-map-and-turn-where-a-light-shines-into-tones"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(SensoryModuleReports).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-combine-separate-sense-reports-and-keep-conflicting-evidence";
 const trials=[[[["run"],"同じ印になる香り 香り甲、香り乙"],[["sample:other","run"],"同じ印になる香り 香り丙"],[["retain:total","run"],"同じ印になる香り 香り甲、香り乙、香り丙"]],[[["run"],"残った品の候補 布の包み、石の玉"],[["report:both","run"],"残った品の候補 布の包み"],[["parcel:hard","run"],"残った品の候補 石の玉"],[["parcel:brick","report:touch","run"],"残った品の候補 石の玉、石の箱"]],[[["run"],"目で分かった形 形はまだ見えない"],[["report:both","run"],"残った品の候補 石の玉"]]];
 for(const [stage,comparisons] of trials.entries()){
  const actions=[];
  assert.equal(replayWorkshopExperiment(id,stage,actions).done,false);
  for(const [i,[trial,expected]] of comparisons.entries()){
   actions.push(...trial);
   const view=replayWorkshopExperiment(id,stage,actions);
   assert.ok(view.observations.at(-1).includes(expected),view.observations.at(-1));
   assert.equal(view.done,i===comparisons.length-1);
  }
 }
});
