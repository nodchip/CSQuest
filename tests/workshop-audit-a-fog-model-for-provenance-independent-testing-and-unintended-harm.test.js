import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {fogModelAssurance} from '../src/workshop-audit-a-fog-model-for-provenance-independent-testing-and-unintended-harm.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=fogModelAssurance;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["場所と天候、収集時期の根拠が確かめられる","晴れ・雨、上流・下流で同じ判定手順を再現できる","検査した版と今動く版の一致を確かめる"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["証拠が足りない場合は人の観測へ戻す","待ち時間、物資や通学への影響も確認","条件別の再確認をしてから使う"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-audit-a-fog-model-for-provenance-independent-testing-and-unintended-harm';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-sec-foundations')?.available.includes(id)??false;
 assert.equal(visible(["workshop-keep-a-model-floodgate-in-a-safe-state-when-sensors-disagree"]),false);
 assert.equal(visible(["workshop-restore-a-lost-pass-with-an-accessible-private-help-desk"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(fogModelAssurance).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-audit-a-fog-model-for-provenance-independent-testing-and-unintended-harm";
 const trials=[[[["run"],"今の道具で別の係が確かめた札 2件"],[["weather:rain","run"],"今の道具で別の係が確かめた札 0件"],[["place:lower","run"],"今の道具で別の係が確かめた札 1件"],[["edition:r3","run"],"今の道具で別の係が確かめた札 0件"]],[[["run"],"現地の見張りに観測を頼む"],[["event:closure","run"],"物資や通学への影響"],[["event:upgrades","run"],"別の控えでまた試す"]]];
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
