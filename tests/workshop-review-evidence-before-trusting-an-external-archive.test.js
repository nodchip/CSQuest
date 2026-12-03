import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {archiveTrustEvidence} from '../src/workshop-review-evidence-before-trusting-an-external-archive.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=archiveTrustEvidence;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["正規の印。期限切れ","新しい担当者と有効な印を確認できる","以前も同じ保管庫から正しい写しを受け取った"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["共通台帳","同じ共通台帳","別に保管した署名付きの点検記録"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-review-evidence-before-trusting-an-external-archive';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-sec-foundations')?.available.includes(id)??false;
 assert.equal(visible(["workshop-combine-an-ai-alert-with-a-second-signal-and-compare-errors"]),false);
 assert.equal(visible(["workshop-compare-four-access-models-when-a-ferry-ledger-changes-hands"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(archiveTrustEvidence).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-review-evidence-before-trusting-an-external-archive";
 const trials=[[[["run"],"書かれた期限は過ぎている"],[["seal:register","run"],"今日も使える印"],[["seal:received","run"],"今日の印は別に確かめる"]],[[["run"],"別々に保管した控えの数 1件"],[["second:region","run"],"別々に保管した控えの数 2件"]]];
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
