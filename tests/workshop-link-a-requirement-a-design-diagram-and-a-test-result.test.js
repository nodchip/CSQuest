import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {integrateRequirementsDiagramsAndTools} from '../src/workshop-link-a-requirement-a-design-diagram-and-a-test-result.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=integrateRequirementsDiagramsAndTools;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[2]),["条件、判断する人と変更記録","決めた役割と正常・拒否の経路","確認した入力と期待、実行した版"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["担当者が理解できる文書と図、共通のIDと版","渡した入力の版、検査結果、成功・失敗コード","使う人に必要な情報だけを取り出す。失敗時に調べられる記録"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-link-a-requirement-a-design-diagram-and-a-test-result';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-se-tools')?.available.includes(id)??false;
 assert.equal(visible(["workshop-match-a-build-and-continuous-integration-report-to-its-revision"]),false);
 assert.equal(visible(["workshop-check-a-version-range-and-a-lockfile-before-updating-a-component"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(integrateRequirementsDiagramsAndTools).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-link-a-requirement-a-design-diagram-and-a-test-result";
 const trials=[[[["run"],"申し込みを受け付けた"],[["gate:closed","run"],"申し込めたが、西門は閉まっている"],[["flow:guard","run"],"申し込みを断り、東門を示した"],[["gate:open","run"],"申し込みを受け付けた"]],[[["run"],"試した記録はない"],[["plan:part","run"],"閉まっている時の記録は添えていない"],[["plan:full","run"],"どの版で門の約束を守れたか分かる"]]];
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
