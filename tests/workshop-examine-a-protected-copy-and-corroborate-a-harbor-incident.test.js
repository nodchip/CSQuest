import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {harborInvestigationProcess} from '../src/workshop-examine-a-protected-copy-and-corroborate-a-harbor-incident.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=harborInvestigationProcess;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["掲示の変更と停止に関係する時間・記録・権限を確認","原本を不用意に変えず、照合値を取り、認められた写しを保管","確認済みの写しを使い、別の窓口の時刻や変更記録と比べる"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["同じと確認した比較値と写しが一致","異なる時刻。時計のずれや別の操作の可能性がある","すぐに同じ操作か決めず、証拠と仮説を分ける"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-examine-a-protected-copy-and-corroborate-a-harbor-incident';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-sec-forensics')?.available.includes(id)??false;
 assert.equal(visible(["workshop-choose-safe-guard-conditions-and-test-timing-in-a-model-drawbridge"]),false);
 assert.equal(visible(["workshop-predict-how-a-warning-policy-changes-the-data-seen-next-day"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(harborInvestigationProcess).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-examine-a-protected-copy-and-corroborate-a-harbor-incident";
 const trials=[[[["run"],"元の帳面の状態が変わり得る"],[["record:copy","run"],"印が合う写しを調べる"],[["record:unsigned","run"],"あとで確かめられない"]],[[["run"],"書き直した時刻だけ"],[["range:two","run"],"時計のずれを確認"],[["range:three","run"],"同じ頃だが、原因までは分からない"]]];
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
