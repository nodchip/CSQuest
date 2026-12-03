import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {safeAvailableRequestGate} from '../src/workshop-keep-the-guild-counter-open-for-valid-requests.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=safeAvailableRequestGate;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,2]);
 assert.deepEqual(trials.validation.run([trials.validation.answer].flat()).plot.rows.map(r=>r[2]),["処理へ回す","調べてから断る","中身を渡せない"]);
 assert.deepEqual(trials.rate.run([trials.rate.answer].flat()).plot.rows.map(r=>r[2]),["2","2","2"]);
 assert.deepEqual(trials.scope.run([trials.scope.answer].flat()).plot.rows.map(r=>r[2]),["必要な状況のみ","全体の案内","公開する案内には含めない"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-keep-the-guild-counter-open-for-valid-requests';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='test-the-workshops-parallel-designs')?.available.includes(id)??false;
 assert.equal(visible(["workshop-check-what-must-stay-true-before-publishing-the-total"]),false);
 assert.equal(visible(["workshop-read-the-checkers-evidence-for-the-guild-gate"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(safeAvailableRequestGate).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-keep-the-guild-counter-open-for-valid-requests";
 const trials=[[[["run"],"窓口の返事 受け付けた"],[["entry:form","run"],"札の形 整っていない"],[["entry:role","run"],"帳面の許可 なし"]],[[["run"],"受け付けたA、B、Cの数 4、0、0"],[["rule:each","run"],"受け付けたA、B、Cの数 2、1、1"]],[[["run"],"あなたの札は受け付けた"],[["notice:others","run"],"その札の中身は返せない"],[["who:visitor","notice:public","run"],"今日は四件を受け付けた"]]];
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
