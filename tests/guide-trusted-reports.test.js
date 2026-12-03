import test from 'node:test';
import assert from 'node:assert/strict';
import {guideTrustedReportsTrials} from '../src/guide-trusted-reports.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {lateRegionQuestGroups} from '../src/late-region-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=guideTrustedReportsTrials;
 assert.deepEqual(Object.values(trials).map(trial=>trial.answer),[0,1,2,1,0,2]);
 assert.equal(trials.verify.run([0]).plot.rows.length,3);
 assert.equal(trials.verify.run([2]).ok,false);
 assert.match(trials.distinguish.run([1]).lines[0],/確認した事実/);
 assert.match(trials.history.run([1]).lines[0],/13人は名前を使われた人/);
 assert.equal(trials.history.run([1]).ok,false);
 assert.match(trials.history.run([2]).lines[0],/品やお金を渡した人/);
 assert.match(newEntrances['guide-trusted-reports'].lesson,/Twitter.*130を超える/);
 assert.match(trials.recovery.run([1]).lines[0],/アカウントや契約を回復/);
 assert.match(trials.inform.run([0]).lines[0],/本物の知らせ/);
 assert.match(trials.review.run([2]).lines[0],/見つかった後の回復/);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='guide-trusted-reports';
 const visible=done=>unlockedQuestGroups(lateRegionQuestGroups('guide',done,false),questGroupPlans.guide,done).find(group=>group.id==='local-60')?.available.includes(id)??false;
 assert.equal(visible(["guide-structural-routes","guide-computing-contributors"]),false);
 assert.equal(visible(["guide-structural-routes","guide-computing-contributors","guide-festival-cultures"]),true);
 assert.equal(newEntrances[id].scenarios.length,6);
 Object.values(guideTrustedReportsTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
