import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {finiteInputAssurance} from '../src/workshop-test-bounded-reservation-inputs-and-state-what-the-tests-guarantee.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=finiteInputAssurance;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["１と８","０と９","文字の『４』、空の値、小数","受理した値だけを保存でき、拒否では台帳が変わらない"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["１〜８を受理。ほかは拒否","文字・小数・空・リスト等を拒否","この範囲にない入力や、制度上の上限が使い手の目的に合うか"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-test-bounded-reservation-inputs-and-state-what-the-tests-guarantee';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-sec-coding')?.available.includes(id)??false;
 assert.equal(visible(["workshop-update-a-verified-ferry-component-and-check-all-installed-versions"]),false);
 assert.equal(visible(["workshop-classify-reported-malware-behavior-and-rebuild-an-affected-notice-desk"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(finiteInputAssurance).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-test-bounded-reservation-inputs-and-state-what-the-tests-guarantee";
 const trials=[[[["run"],"台帳に足した申し込み 2件"],[["set:integer","run"],"台帳に足した申し込み 8件"],[["set:other","run"],"台帳を変えずに返した申し込み 7件"],[["set:all","run"],"台帳を変えずに返した申し込み 11件"]],[[["run"],"同じ十九枚で確かめ直せる"],[["plan:sweeping","run"],"どの札をどんな条件で試したか分からない"]]];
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
