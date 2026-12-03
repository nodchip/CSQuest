import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {functionalAndQualityFerryRequirements} from '../src/workshop-distinguish-a-ferry-reservation-feature-from-its-quality-targets.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=functionalAndQualityFerryRequirements;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[2]),["操作と処理の結果","測る環境と時間分布","入出力の方法、焦点と選択の順序"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["正しく表示された","95パーセンタイルは2.4秒","予約はできるが訂正できない"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-distinguish-a-ferry-reservation-feature-from-its-quality-targets';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-se-requirements')?.available.includes(id)??false;
 assert.equal(visible(["workshop-check-whether-reservation-requirements-are-consistent-and-testable"]),false);
 assert.equal(visible(["workshop-collect-ferry-requirements-from-travelers-staff-and-maintainers"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(functionalAndQualityFerryRequirements).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-distinguish-a-ferry-reservation-feature-from-its-quality-targets";
 const trials=[[[["run"],"100回のうち短い方から95番目の時間 1.6秒"],[["condition:busy","run"],"100回のうち短い方から95番目の時間 2.4秒"],[["method:keys","run"],"前に戻る札を順に選べなかった"]],[[["run"],"港38番を受け取ったので約束を守れた"],[["part:wait","run"],"2秒までの約束を守れていない"],[["part:input","run"],"直す札まで進めなかった"]]];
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
