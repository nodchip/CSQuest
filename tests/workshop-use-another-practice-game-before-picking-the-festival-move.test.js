import test from 'node:test';
import assert from 'node:assert/strict';
import {festivalMctsCases} from '../src/workshop-use-another-practice-game-before-picking-the-festival-move.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=festivalMctsCases;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0,2]);
 assert.deepEqual(trials.select.run([trials.select.answer].flat()).plot.rows.map(r=>r[3]),["約1.362","約1.724","q + √(2 ln N / n)"]);
 assert.deepEqual(trials.rollout.run([trials.rollout.answer].flat()).plot.rows.map(r=>r[1]),["まだ調べていない合法手を木に一つ加える","その場所から決めた方針で終わりまで進め、今回は勝ち1","通った節の訪問回数と、同じ視点での勝ち数を更新"]);
 assert.deepEqual(trials.move.run([trials.move.answer].flat()).plot.rows.map(r=>r[1]),["試行が少ない候補も調べるための探索の点","今回は子の訪問回数が最も多い手を使う","模擬対戦の方針や回数で結果が変わる"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-use-another-practice-game-before-picking-the-festival-move';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='find-a-solution-in-a-space-of-possibilities')?.available.includes(id)??false;
 assert.equal(visible(["workshop-let-a-warmer-search-cross-the-ridge-before-cooling"]),false);
 assert.equal(visible(["workshop-test-a-new-lantern-pattern-from-two-parent-patterns"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(festivalMctsCases).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
