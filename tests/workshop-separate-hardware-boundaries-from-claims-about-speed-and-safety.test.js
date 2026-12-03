import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {hardwareBoundariesAndTrust} from '../src/workshop-separate-hardware-boundaries-from-claims-about-speed-and-safety.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=hardwareBoundariesAndTrust;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["決めた暗号の計算を速くする","他の仕事から鍵や記録へ直接届く範囲を制限","別の仕事でも待ち時間に共通の影響が出る場合がある"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["使っている機種・版で対象か","適用された版、既存の権限・性能への影響","特に保護したい処理をどの範囲に分けるか"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-separate-hardware-boundaries-from-claims-about-speed-and-safety';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-sec-foundations')?.available.includes(id)??false;
 assert.equal(visible(["workshop-audit-a-fog-model-for-provenance-independent-testing-and-unintended-harm"]),false);
 assert.equal(visible(["workshop-review-ai-data-rights-and-protect-confirmation-from-false-messages"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(hardwareBoundariesAndTrust).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-separate-hardware-boundaries-from-claims-about-speed-and-safety";
 const trials=[[[["run"],"印の照合にかかった時間 12刻"],[["machine:closed","run"],"他の机から直接は開けない"],[["machine:common","run"],"同じ入口を使う日の待ち時間"]],[[["run"],"この台の型と版に合っているか"],[["record:installed","run"],"読む係と待つ長さが変わったか"],[["record:division","run"],"他の係と分け合う部品"]]];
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
