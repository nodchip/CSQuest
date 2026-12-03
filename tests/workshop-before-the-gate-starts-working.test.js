import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopBeforeTheGateStartsWorkingTrials} from '../src/workshop-before-the-gate-starts-working.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopBeforeTheGateStartsWorkingTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2,1]);
 assert.deepEqual(trials.checkpoints.run([trials.checkpoints.answer].flat()).plot.rows.map(r=>r[0]),["オフラインの保存媒体","OSより前の起動","利用者から依頼を受ける窓口"]);
 assert.deepEqual(trials.boot.run([trials.boot.answer].flat()).plot.rows.map(r=>r[1]),["通過","停止","通過","通過"]);
 assert.deepEqual(trials.boot.run([trials.boot.answer].flat()).plot.rows.map(r=>r[2]),["通過","未到達","停止","通過"]);
 assert.deepEqual(trials.boot.run([trials.boot.answer].flat()).plot.rows.map(r=>r[3]),["通過","未到達","未到達","停止"]);
 assert.deepEqual(trials.boundary.run([trials.boundary.answer].flat()).plot.rows.map(r=>r[2]),["許可","許可","拒否","拒否"]);
 assert.deepEqual(trials.tests.run([trials.tests.answer].flat()).plot.rows.map(r=>r[1]),["確認が足りない","防ぐ","防ぐ"]);
 assert.deepEqual(trials.tests.run([trials.tests.answer].flat()).plot.rows.map(r=>r[3]),["防ぐ","確認が足りない","防ぐ"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-before-the-gate-starts-working';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='tools-under-one-operating-system')?.available.includes(id)??false;
 assert.equal(visible(["workshop-choose-a-plan-for-each-machine"]),false);
 assert.equal(visible(["workshop-keep-an-old-tool-working-in-a-new-shop"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopBeforeTheGateStartsWorkingTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-before-the-gate-starts-working";
 const trials=[[[["run"],"受付が閉じていても帳面を守る"],[["check:boot","run"],"仕掛けが動く前に封印を見る"],[["check:desk","run"],"頼んだ人と帳面の持ち場を確かめる"]],[[["inspect","inspect","inspect","run"],"門の仕掛け 動き始めた"],[["outer","inspect","run"],"止めた場所 起こす係の封印"],[["inner","inspect","inspect","run"],"止めた場所 中心の封印"],[["old","inspect","inspect","inspect","run"],"止めた場所 部品の版"]],[[["run"],"窓口の返事 帳面を渡す"],[["ledger:other","run"],"持ち場が違うので渡さない"],[["person:unknown","run"],"誰か分かるまでは渡さない"]],[[["run"],"しまった帳面 点検が足りない"],[["shelf:on","boot:on","run"],"受付で渡す帳面 点検が足りない"],[["desk:on","run"],"受付で渡す帳面 点検を通った"]]];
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
