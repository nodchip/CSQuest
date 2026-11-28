import test from 'node:test';
import assert from 'node:assert/strict';
import {reliabilityTargetsByServicePurpose} from '../src/workshop-set-reliability-requirements-for-a-souvenir-display-and-route-information.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=reliabilityTargetsByServicePurpose;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[2]),["あとから見られる","確認した別の案内。最新が不明なら明示","どの時刻・件数で調べるか"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["どの失敗を数えるか、確認期限、使う期間","最新が不明なら確定と表示しない","試行と失敗数、利用者が受け取る状態、代替の結果"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-set-reliability-requirements-for-a-souvenir-display-and-route-information';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-se-reliability')?.available.includes(id)??false;
 assert.equal(visible(["workshop-find-possible-unknown-consumers-before-retiring-a-legacy-interface"]),false);
 assert.equal(visible(["workshop-calculate-observed-failure-frequency-and-availability-from-a-service-log"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(reliabilityTargetsByServicePurpose).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
