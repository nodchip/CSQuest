import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopCheckThePublicRepairNoticeTrials} from '../src/workshop-check-the-public-repair-notice.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopCheckThePublicRepairNoticeTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,2,0]);
 assert.deepEqual(trials.visible.run([trials.visible.answer].flat()).plot.rows.map(r=>r[0]),["ソースと変更の記録","提供元の更新のお知らせ","修正コード"]);
 assert.deepEqual(trials.evidence.run([trials.evidence.answer].flat()).plot.rows.map(r=>r[0]),["管理の土台の働きに関する報告","修正が公開された","更新したと担当から返事があった"]);
 assert.deepEqual(trials.response.run([trials.response.answer].flat()).plot.rows.map(r=>r[0]),["公開済みの問題の影響が分かった","以前にない問題だと思われる","修正後に別の仕事へ影響が出た"]);
 assert.deepEqual(trials.balance.run([trials.balance.answer].flat()).plot.rows.map(r=>r[2]),["実際にどれだけ検査され、担当が修正できるか","互換性と必要なテスト、利用中の版と更新の有無","作業の時間と障害の後に戻せる備え"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-check-the-public-repair-notice';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='choose-how-to-maintain-the-workshops-tools')?.available.includes(id)??false;
 assert.equal(visible(["workshop-restore-the-record-and-resume-safely"]),false);
 assert.equal(visible(["workshop-restart-only-the-stalled-work"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopCheckThePublicRepairNoticeTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-check-the-public-repair-notice";
 const trials=[[[["post","run"],"工房で動く道具 まだ前のまま"],[["verify","deliver","run"],"工房で動く道具 まだ前のまま"],[["apply","run"],"工房で動く道具 修理した道具"]],[[["run"],"工房の道具 修理前"],[["source:elm","run"],"工房の道具 修理前"],[["tool:updated","run"],"工房の道具 楡の二番に直しが入っている"]],[[["run"],"渡した知らせ 公開済みの直しを工房の当番に届けた"],[["case:new","route:maker","run"],"渡した知らせ 新しい疑いを道具の作り手に伝えた"],[["case:regression","route:test","run"],"渡した知らせ 修理後にできなくなった仕事を試験係に伝えた"]],[[["run"],"修理は効いた はい、いつもの布を裁てる いいえ"],[["candidate:adapted","run"],"修理は効いた はい、いつもの布を裁てる はい"]]];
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
