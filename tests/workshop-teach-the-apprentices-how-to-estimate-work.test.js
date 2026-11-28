import test from 'node:test';
import assert from 'node:assert/strict';
import {apprenticeComplexityBriefingCases} from '../src/workshop-teach-the-apprentices-how-to-estimate-work.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=apprenticeComplexityBriefingCases;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2,1,0,2,1]);
 assert.deepEqual(trials.size.run([trials.size.answer].flat()).plot.rows.map(r=>r[1]),["棚に並ぶ本の冊数 n","棚の一か所で番号を確認","番号順に並べた棚、不在の本を探す"]);
 assert.deepEqual(trials.range.run([trials.range.answer].flat()).plot.rows.map(r=>r[1]),["1回","8回","平均4.5回"]);
 assert.deepEqual(trials.bounds.run([trials.bounds.answer].flat()).plot.rows.map(r=>r[1]),["十分大きい範囲で、定数倍した基準以下","十分大きい範囲で、定数倍した基準以上","どちらの条件でも同じ基準を使える"]);
 assert.deepEqual(trials.space.run([trials.space.answer].flat()).plot.rows.map(r=>r[1]),["二行で次の行を計算","全表をたどるか、過去の情報の再計算などで復元"]);
 assert.deepEqual(trials.elapsed.run([trials.elapsed.answer].flat()).plot.rows.map(r=>r[2]),[13,17]);
 assert.deepEqual(trials.deadline.run([trials.deadline.answer].flat()).plot.rows.map(r=>r[2]),["毎秒10万件でも1分を超える","残り時間と使える保証を確認"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-teach-the-apprentices-how-to-estimate-work';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='compare-the-cost-of-solving-the-problem')?.available.includes(id)??false;
 assert.equal(visible(["workshop-count-work-cells-without-counting-the-read-only-input"]),false);
 assert.equal(visible(["workshop-reach-the-far-gate-by-reusing-the-middle-check"]),true);
 assert.equal(newEntrances[id].scenarios.length,6);
 Object.values(apprenticeComplexityBriefingCases).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
