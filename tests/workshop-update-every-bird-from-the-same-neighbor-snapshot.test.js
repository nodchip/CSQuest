import test from 'node:test';
import assert from 'node:assert/strict';
import {flockLocalAlignmentCases} from '../src/workshop-update-every-bird-from-the-same-neighbor-snapshot.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=flockLocalAlignmentCases;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0,2]);
 assert.deepEqual(trials.local.run([trials.local.answer].flat()).plot.rows.map(r=>r[1]),["近すぎる相手から距離を取る","近くにいる相手の速度に向きを合わせる","近くにいる相手の位置の中心側へ寄る"]);
 assert.deepEqual(trials.align.run([trials.align.answer].flat()).plot.rows.map(r=>r[3]),["新しい速度0.5","新しい速度0","新しい速度−0.5"]);
 assert.deepEqual(trials.patterns.run([trials.patterns.answer].flat()).plot.rows.map(r=>r[1]),["新しくどの相手が計算に加わるか","近すぎる個体が減るか","同じ初期配置で、群れのまとまりや方向を複数の時刻で記録"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-update-every-bird-from-the-same-neighbor-snapshot';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='build-agents-that-can-work-with-others')?.available.includes(id)??false;
 assert.equal(visible(["workshop-assemble-a-soar-style-gate-helper-from-observations-and-rules"]),false);
 assert.equal(visible(["workshop-assign-roles-for-shared-cargo-and-compare-a-competing-claim"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(flockLocalAlignmentCases).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
