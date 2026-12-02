import test from 'node:test';
import assert from 'node:assert/strict';
import {portableAlarmApplicationDesign} from '../src/workshop-design-a-portable-alarm-from-traveler-needs-clock-state-and-recovery-tests.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=portableAlarmApplicationDesign;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["今の時刻が確かか、または設定し直しが必要か","設定したことと、今有効な合図かを保存","分かる方法で知らせ、本人が合図を止められる"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["必要な時点に合図し、一度の操作で止められる","再設定を促し、確実に合図すると誤って知らせない","設定を必要な範囲で復元し、時点・表示・電力を確かめる"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-design-a-portable-alarm-from-traveler-needs-clock-state-and-recovery-tests';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-spd-embedded')?.available.includes(id)??false;
 assert.equal(visible(["workshop-analyze-failure-cases-and-prioritize-protective-actions-for-a-model-lantern"]),false);
 assert.equal(visible(["workshop-check-a-formal-lantern-deadline-and-interpret-a-counterexample"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(portableAlarmApplicationDesign).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('the player operates and compares results before continuing',()=>{
 const id="workshop-design-a-portable-alarm-from-traveler-needs-clock-state-and-recovery-tests";
 const trials=[[[["six","run"],"合図の時刻 6時"],[["tick","run"],"目覚まし 鳴っている"],[["stop","run"],"鳴っていた合図を止めた"]],[[["remove","replace","run"],"時計 今の時刻を合わせてください"],[["tick","run"],"今の時刻を合わせるまで合図を待つ"],[["clock","tick","run"],"目覚まし 鳴っている"]]];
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
