import test from 'node:test';
import assert from 'node:assert/strict';
import {jointLearnersCoordinationCases} from '../src/workshop-learn-to-pick-the-same-lamp-while-the-other-helper-learns-too.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=jointLearnersCoordinationCases;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2,1]);
 assert.deepEqual(trials.payoffs.run([trials.payoffs.answer].flat()).plot.rows.map(r=>r[2]),[1,0,0,1]);
 assert.deepEqual(trials.tie.run([trials.tie.answer].flat()).plot.rows.map(r=>r[2]),["次も異なる色を選ぶ","次は両方が評価の高い赤を選ぶ"]);
 assert.deepEqual(trials.adapt.run([trials.adapt.answer].flat()).plot.rows.map(r=>r[1]),["相手の方針や協調の合図が変わったかを調べる","一人だけ変える場合と、両方変える場合を区別する","平均の点だけでなく、そろうまでの試行数や方針変更後の点も記録する"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-learn-to-pick-the-same-lamp-while-the-other-helper-learns-too';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='build-agents-that-can-work-with-others')?.available.includes(id)??false;
 assert.equal(visible(["workshop-assign-roles-for-shared-cargo-and-compare-a-competing-claim"]),false);
 assert.equal(visible(["workshop-update-every-bird-from-the-same-neighbor-snapshot"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(jointLearnersCoordinationCases).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
