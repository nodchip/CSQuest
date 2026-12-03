import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {recoverFromProtectedCopies} from '../src/workshop-restore-a-harbor-service-from-separately-protected-clean-copies.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=recoverFromProtectedCopies;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["読めない記録が増え、隣の窓口へつながる","普段は受付につながらず、直近の確認済み","紙で時刻と受付の可否を知らせられる"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["不要な権限を減らし、必要な更新を適用したか確認","通常の受付の権限では変更できず、実際に戻せるか確認","影響がない場所へ戻し、内容と通常の操作を確かめる"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-restore-a-harbor-service-from-separately-protected-clean-copies';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-sec-coding')?.available.includes(id)??false;
 assert.equal(visible(["workshop-review-authorized-assessment-records-and-retest-the-fixed-guard"]),false);
 assert.equal(visible(["workshop-review-malware-alert-thresholds-using-synthetic-labeled-records"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(recoverFromProtectedCopies).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-restore-a-harbor-service-from-separately-protected-clean-copies";
 const trials=[[[["run"],"隣の写しも読み直せない"],[["source:sealed","run"],"別の台へ戻して通常の仕事を試せる"],[["source:paper","run"],"今日の時刻だけは知らせられる"]],[[["run"],"まだ席を確定できない"],[["policy:verify","run"],"古い便の控えと新しい申し込みを確かめた"],[["permission:separate","run"],"受付の係と離れの写しの権限が分かれている"]]];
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
