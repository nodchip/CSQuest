import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {prioritizeEarlyRequirementRiskReduction} from '../src/workshop-schedule-early-tests-for-the-riskiest-route-requirements.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=prioritizeEarlyRequirementRiskReduction;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[2]),["なし","A","なし","BとC"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[2]),["記録時刻を表示し、確かめられない時は別の案内へ","記録の必要性と公開範囲を確認。残す理由のないものは保存しない","担当、検証の日と相談先を決める"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-schedule-early-tests-for-the-riskiest-route-requirements';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-se-requirements')?.available.includes(id)??false;
 assert.equal(visible(["workshop-collect-ferry-requirements-from-travelers-staff-and-maintainers"]),false);
 assert.equal(visible(["workshop-distinguish-a-ferry-reservation-feature-from-its-quality-targets"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(prioritizeEarlyRequirementRiskReduction).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-schedule-early-tests-for-the-riskiest-route-requirements";
 const trials=[[[["weather","run"],"門が閉まった日にどうなるか未確認"],[["origin","paint","weather","run"],"絵を仕上げてから前の案内が危ないと分かった"],[["reset","origin","weather","paint","deliver","run"],"広場で受け付けまで試せた"]],[[["run"],"閉まった西門へ向かった"],[["plan:time","run"],"西門には向かわなかった"],[["record:fresh","run"],"西門は閉鎖。東門へ"]]];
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
