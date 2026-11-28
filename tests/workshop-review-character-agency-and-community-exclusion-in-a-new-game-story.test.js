import test from 'node:test';
import assert from 'node:assert/strict';
import {evaluateGameRepresentation} from '../src/workshop-review-character-agency-and-community-exclusion-in-a-new-game-story.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=evaluateGameRepresentation;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,0]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["出身地で一つの性格や役割に決めない","自分の経験と考えから案を出し、意見を変えられる","違う考えの人物が、物語へ実際に影響を与える"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["人種や出自を一つの特徴に決めつけず、受け止め方を確かめる","出自を理由に追い出さない規則、非公開の報告と対応","参加できなかった人の話も、無理に公表させずに聞く"]);
 assert.deepEqual(trials.apply.run([trials.apply.answer].flat()).plot.rows.map(r=>r[1]),["誰が出てくるかと場面の長さ","誰の提案で話が変わり、誰の視点で出来事が見えるか","異なる遊び手が登場人物をどう理解したかと、その根拠の場面"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-review-character-agency-and-community-exclusion-in-a-new-game-story';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-spd-sep-game')?.available.includes(id)??false;
 assert.equal(visible(["workshop-compare-healthy-play-options-without-diagnosing-a-player-from-time-alone"]),false);
 assert.equal(visible(["workshop-compare-repairable-game-devices-and-check-worker-protection-before-purchase"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(evaluateGameRepresentation).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
