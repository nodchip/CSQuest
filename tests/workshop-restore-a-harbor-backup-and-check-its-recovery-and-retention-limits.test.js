import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {restoreBackupPolicy} from '../src/workshop-restore-a-harbor-backup-and-check-its-recovery-and-retention-limits.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=restoreBackupPolicy;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["上限６時間。最後に使える写しは８時、停止は13時","上限45分。この訓練の受付は33分で再開","復元の状態と使える記録を確認する"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["写した後に３件目を追加し、元には３件","整合性検査はok。写した時点の２件がある","保存期限、写しの保護、委託先の権限、漏えい時の連絡も別に定める"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-restore-a-harbor-backup-and-check-its-recovery-and-retention-limits';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-sec-governance')?.available.includes(id)??false;
 assert.equal(visible(["workshop-assign-a-harbor-requirement-to-the-right-level-of-security-policy"]),false);
 assert.equal(visible(["workshop-reduce-data-exposure-in-program-logs-and-database-exports"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(restoreBackupPolicy).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-restore-a-harbor-backup-and-check-its-recovery-and-retention-limits";
 const trials=[[[["run"],"この写しで戻せない時間 7時間"],[["copy:morning","plan:late","run"],"戻る時刻まで 52分"],[["plan:ready","run"],"二つとも間に合った"]],[[["run"],"読める控えの番号 1、2、3"],[["source:copy","run"],"読める控えの番号 1、2"],[["source:expired","run"],"棚にない写しでは窓口を開けない"]]];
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
