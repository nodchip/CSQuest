import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {integratedHumanCenteredRouteProject} from '../src/workshop-integrate-traveler-feedback-and-testing-into-a-route-project.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=integratedHumanCenteredRouteProject;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[2]),["移動、照明、通信が違う場面を見る","誰がどの場面で同じ用件を分かるか","達成、迷い、支援の必要性を記録"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["６人中５人が使える道を見つけた","読めなかったという報告が二つ","前の版のまま残る場合があった"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-integrate-traveler-feedback-and-testing-into-a-route-project';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-hci-sep')?.available.includes(id)??false;
 assert.equal(visible(["workshop-keep-two-tile-pattern-drafts-and-undo-a-change-while-exploring"]),false);
 assert.equal(visible(["workshop-clarify-a-spoken-route-request-and-allow-a-text-fallback"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(integratedHumanCenteredRouteProject).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-integrate-traveler-feedback-and-testing-into-a-route-project";
 const trials=[[[["run"],"六人のうち五人"],[["condition:night","run"],"字が暗くて読めない"],[["condition:paper","run"],"昨日のまま"],[["phase:updated","run"],"今の行き先を書けた"],[["condition:night","run"],"暗い広場でも次の門の名が読めた"]],[[["run"],"まだ昨日のまま"],[["follow:paper","run"],"いつの案内か読めた"],[["follow:again","run"],"実際に歩いて東門を選べた"]]];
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
