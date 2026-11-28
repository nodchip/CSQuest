import test from 'node:test';
import assert from 'node:assert/strict';
import {sharedExhibitVersions} from '../src/workshop-agree-on-a-shared-model-when-two-visitors-act-at-once.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=sharedExhibitVersions;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0]);
 assert.deepEqual(trials.collision.run([trials.collision.answer].flat()).plot.rows.map(r=>r[2]),["先に受け付け、版6が確定","版5を前提に送った操作が後から着く","後から着いた操作の前提を確認する"]);
 assert.deepEqual(trials.delivery.run([trials.delivery.answer].flat()).plot.rows.map(r=>r[2]),["通知の版番号","操作の一意な印","どの版からの差分か、または完全な状態"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-agree-on-a-shared-model-when-two-visitors-act-at-once';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-git-immersion')?.available.includes(id)??false;
 assert.equal(visible(["workshop-measure-a-view-update-from-motion-to-light-and-reduce-its-cost"]),false);
 assert.equal(visible(["workshop-prepare-both-branches-before-the-museum-film-reaches-a-fork"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(sharedExhibitVersions).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
