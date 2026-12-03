import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {leastPrivilegeAndPsychologicalAcceptability} from '../src/workshop-restore-service-with-least-access-and-a-recovery-flow-people-can-use.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=leastPrivilegeAndPsychologicalAcceptability;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[2]),["他の旅人の連絡先や受付をまとめて表示","規則や全体の設定を勝手に変更","未確認のまま個別の記録を渡す"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["理由を分かる範囲で伝え、無関係の記録は出さない","いつもの方法に加え、使える支援と連絡先を選べる","必要な確認を行い、本人の用件を続ける"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-restore-service-with-least-access-and-a-recovery-flow-people-can-use';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-se-design')?.available.includes(id)??false;
 assert.equal(visible(["workshop-trace-which-ferry-requirements-are-covered-by-a-design-and-tests"]),false);
 assert.equal(visible(["workshop-measure-the-speed-and-outage-tradeoffs-of-two-ferry-notice-designs"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(leastPrivilegeAndPsychologicalAcceptability).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-restore-service-with-least-access-and-a-recovery-flow-people-can-use";
 const trials=[[[["run"],"開いた札 本人の受付"],[["record:others","run"],"この札を開く許しがない"],[["role:worker","record:own","run"],"本人が確かめた訂正だけ"],[["record:rules","run"],"この札を開く許しがない"],[["role:unconfirmed","record:own","run"],"この札を開く許しがない"]],[[["run"],"この窓口に別の道がない"],[["help:alternate","run"],"連絡方法を選び"],[["situation:confirmed","run"],"本人の控えを開き"]]];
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
