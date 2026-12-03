import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {versionedRecipeBuildReproducibility} from '../src/workshop-reproduce-a-build-from-a-versioned-recipe-and-declared-inputs.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=versionedRecipeBuildReproducibility;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["どの入力と規則で成果物を作るかを明らかにする","端末の既定値で結果が変わらないようにする","異なる工房が同じ内容を作れたか調べる"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[2]),["東・西の順に並べ、基準のハッシュと一致","順が違っても、同じデータと同じ手順で一致","成果物とハッシュが変わった"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-reproduce-a-build-from-a-versioned-recipe-and-declared-inputs';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-se-tools')?.available.includes(id)??false;
 assert.equal(visible(["workshop-choose-how-to-communicate-with-a-sponsor-a-customer-and-users"]),false);
 assert.equal(visible(["workshop-prepare-a-recovery-plan-for-on-site-remote-hybrid-and-virtual-teams"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(versionedRecipeBuildReproducibility).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-reproduce-a-build-from-a-versioned-recipe-and-declared-inputs";
 const trials=[[[["run"],"最初に配った札との照合 同じ内容"],[["order:east","run"],"最初に配った札との照合 同じ内容"],[["edition:new","run"],"東口3／西口2"],[["edition:old","rules:latest","run"],"時刻を添える"]],[[["run"],"朝の鐘"],[["weaver:west","run"],"夕方の鐘"],[["time:agreed","run"],"一緒に決めた手順を記した"],[["weaver:east","run"],"一緒に決めた手順を記した"]]];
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
