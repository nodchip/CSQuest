import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {verifyAndValidateTheGateNeed} from '../src/workshop-verify-a-gate-notice-against-its-specification-and-validate-the-need.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=verifyAndValidateTheGateNeed;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[2]),["表示されて合格","三人のうち一人だけ選べた","使う場面で再確認する"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["西門閉鎖と東門へ向かう表示が出る","案内を初めて見る人が使える経路を選ぶ","暗い時間帯や別の道ではまだ確認していない"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-verify-a-gate-notice-against-its-specification-and-validate-the-need';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-se-validation')?.available.includes(id)??false;
 assert.equal(visible(["workshop-promote-a-tested-build-with-a-versioned-handoff-and-a-recovery-plan"]),false);
 assert.equal(visible(["workshop-use-operational-feedback-to-keep-a-route-information-service-resilient"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(verifyAndValidateTheGateNeed).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-verify-a-gate-notice-against-its-specification-and-validate-the-need";
 const trials=[[[["run"],"西門が閉じたことを伝えたか 伝えた"],[["test:walk","run"],"東門へ向かえた人数 1人 / 3人"],[["sign:route","run"],"東門へ向かえた人数 3人 / 3人"]],[[["run"],"東門へ向かえた人数 3人 / 3人"],[["light:dark","run"],"東門へ向かえた人数 1人 / 3人"]]];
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
