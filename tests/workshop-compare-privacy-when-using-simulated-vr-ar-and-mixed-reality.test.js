import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {mixedRealityPrivacyComparison} from '../src/workshop-compare-privacy-when-using-simulated-vr-ar-and-mixed-reality.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=mixedRealityPrivacyComparison;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[2]),["頭や手の動き。部屋の映像はこの案では使わない","位置合わせに使う机や近くの物の映像","部屋の形や手の動き。周囲や同席者が写る場合もある"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["必要な形だけ使い、元の映像を保存しない方式","目的や共有先、保持期間を説明する方式","写る場所での説明と、参加しないで見る方法"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-compare-privacy-when-using-simulated-vr-ar-and-mixed-reality';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-hci-design')?.available.includes(id)??false;
 assert.equal(visible(["workshop-recover-from-a-wrong-route-notice-with-an-explicit-undo"]),false);
 assert.equal(visible(["workshop-check-text-contrast-and-group-related-parts-of-a-route-notice"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(mixedRealityPrivacyComparison).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-compare-privacy-when-using-simulated-vr-ar-and-mixed-reality";
 const trials=[[[["run"],"頭と手の動き"],[["view:lens","run"],"近くを通った人も映り得る"],[["view:hands","run"],"近くの人の形も含まれ得る"]],[[["run"],"部屋の見え方の記録"],[["company:near","run"],"部屋と近くにいる人の記録"],[["way:local","run"],"別の場所へ記録を送らない"],[["way:paper","run"],"紙で読める"]]];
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
