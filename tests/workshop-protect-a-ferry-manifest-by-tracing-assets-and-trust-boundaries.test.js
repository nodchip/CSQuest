import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {ferryManifestThreatReview} from '../src/workshop-protect-a-ferry-manifest-by-tracing-assets-and-trust-boundaries.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=ferryManifestThreatReview;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["誰でも見られ、正しい時刻である","門番だけが名簿を読み、紙が行方不明にならない","紙でも出航の可否を知らせられる"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[2]),["起こりやすさ高、影響大","起こりやすさ中、影響大","起こりやすさ中、影響小"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-protect-a-ferry-manifest-by-tracing-assets-and-trust-boundaries';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-sec-foundations')?.available.includes(id)??false;
 assert.equal(visible(["workshop-compare-a-finite-model-check-with-examples-and-safe-generated-tests"]),false);
 assert.equal(visible(["workshop-check-reservation-states-with-tlc-and-find-valid-assignments-with-z-three"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(ferryManifestThreatReview).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-protect-a-ferry-manifest-by-tracing-assets-and-trust-boundaries";
 const trials=[[[["run"],"時刻と運休の有無"],[["place:keeper","run"],"便の係が持つ鍵が必要"],[["place:paper","run"],"出航できるかを伝える紙"]],[[["run"],"港での見積もり 9点"],[["issue:roles","run"],"港での見積もり 6点"],[["issue:papers","run"],"港での見積もり 2点"]]];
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
