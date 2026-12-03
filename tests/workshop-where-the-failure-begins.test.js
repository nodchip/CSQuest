import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopWhereTheFailureBeginsTrials} from '../src/workshop-where-the-failure-begins.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopWhereTheFailureBeginsTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,2,0,1]);
 assert.deepEqual(trials.concepts.run([trials.concepts.answer].flat()).plot.rows.map(r=>r[0]),["原因（fault）","内部の誤り（error）","サービスの障害（failure）","例外"]);
 assert.deepEqual(trials.chain.run([trials.chain.answer].flat()).plot.rows.map(r=>r[4]),["なし","あり","なし","あり","なし"]);
 assert.deepEqual(trials.cases.run([trials.cases.answer].flat()).plot.rows.map(r=>r[1]),["例外なし","RangeError","RangeError"]);
 assert.deepEqual(trials.kinds.run([trials.kinds.answer].flat()).plot.rows.map(r=>r[1]),["プログラムの実装と仕様","ハードウェアと誤りを検出する記憶","システムのサービスと、処理に必要な前提","計算の前提と、例外時に出す結果"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-where-the-failure-begins';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='keep-the-workshop-running')?.available.includes(id)??false;
 assert.equal(visible(["workshop-test-one-ledger-setting"]),false);
 assert.equal(visible(["workshop-did-we-actually-time-the-work"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopWhereTheFailureBeginsTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-where-the-failure-begins";
 const trials=[[[["run"],"門の返事 通れる"],[["tag:first","run"],"門の返事 通れない"]],[[["run"],"門の返事 通れない"],[["mode:guard","run"],"門の返事 通れる"],[["cause:stamp","mode:raw","run"],"門の返事 通れない"],[["mode:guard","run"],"控えを使った"]],[[["run"],"一組に5個"],[["groups:none","run"],"返事なし"],[["handle:explain","run"],"組の数を確かめてね"]],[[["run"],"門の決まりを調べる"],[["cause:stamp","run"],"読み取りの石を調べる"],[["cause:missing","run"],"帳面の置き場所を調べる"]]];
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
