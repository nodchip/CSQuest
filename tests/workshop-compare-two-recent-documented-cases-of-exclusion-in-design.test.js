import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {recentExclusionEvidenceAndChanges} from '../src/workshop-compare-two-recent-documented-cases-of-exclusion-in-design.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=recentExclusionEvidenceAndChanges;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[2]),["患者向けの手続や記録請求を自分で進められるか","買い物中の誤認や扱いへの影響","二つは異なる仕組みと影響"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["名前・役割・順序を整え、読み上げやキーボードで最後まで使えるか試す","使う必要から再検討し、未確認の自動警告だけで判断しない。訂正や見直しに対応する","対象範囲、苦情の連絡先、変更後に誰が何を試したか"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-compare-two-recent-documented-cases-of-exclusion-in-design';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-hci-sep')?.available.includes(id)??false;
 assert.equal(visible(["workshop-track-who-bears-the-material-social-and-privacy-costs-of-route-information"]),false);
 assert.equal(visible(["workshop-pick-what-data-an-immersive-bridge-exhibit-really-needs"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(recentExclusionEvidenceAndChanges).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-compare-two-recent-documented-cases-of-exclusion-in-design";
 const trials=[[[["run"],"別の人に頼んだ"],[["account:market","run"],"旅人が誤って呼び止められた"],[["scope:broad","run"],"ほかの土地での試行結果がない"]],[[["run"],"読み上げの道具で本人が申し込めた"],[["account:market","run"],"本人を取り違えた"],[["change:check","run"],"門番が訂正した"],[["account:clinic","change:color","run"],"本人の道具で分からない"]]];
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
