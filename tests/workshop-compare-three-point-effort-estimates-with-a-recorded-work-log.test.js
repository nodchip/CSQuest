import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {compareFerryWorkEstimatesWithActual} from '../src/workshop-compare-three-point-effort-estimates-with-a-recorded-work-log.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=compareFerryWorkEstimatesWithActual;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[2]),["2時間","約3.67時間","3時間"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[2]),["追加の希望がなかった","保存された受付を確認する工程が増えた","満員の記録の見直しが必要だった"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-compare-three-point-effort-estimates-with-a-recorded-work-log';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-se-requirements')?.available.includes(id)??false;
 assert.equal(visible(["workshop-assemble-and-use-a-ferry-reservation-mockup-to-confirm-a-requirement"]),false);
 assert.equal(visible(["workshop-trace-a-new-boat-reservation-cap-through-tests-and-saved-records"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(compareFerryWorkEstimatesWithActual).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-compare-three-point-effort-estimates-with-a-recorded-work-log";
 const trials=[[[["method:all","run"],"予定に書く時間 2時間"],[["task:model","method:usual","run"],"予定に書く時間 3時間"],[["method:all","run"],"予定に書く時間 3.67時間"],[["task:verify","run"],"予定に書く時間 3時間"]],[[["run"],"追加の相談がなかった"],[["task:model","run"],"前の申し込みを読み直す仕事が後で加わった"],[["task:verify","run"],"満員の時の案内を見直した"]]];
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
