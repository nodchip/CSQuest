import test from 'node:test';
import assert from 'node:assert/strict';
import {interactivePartitionedSql} from '../src/workshop-combine-large-query-partitions-by-count-and-sum-in-a-repeatable-interactive-analysis.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=interactivePartitionedSql;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["４か所で各50,000件","25万・30万・25万・30万","必要な範囲の対象を絞り、件数と合計で平均を求める"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["２件で８","８件で72","10件。合計を足して80"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-combine-large-query-partitions-by-count-and-sum-in-a-repeatable-interactive-analysis';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-spd-interactive')?.available.includes(id)??false;
 assert.equal(visible(["workshop-combine-a-new-platform-affordance-with-accessible-cooperative-learning-rules"]),false);
 assert.equal(visible(["workshop-sort-a-notebook-cell-and-reproduce-its-result-after-restarting-the-kernel"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(interactivePartitionedSql).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
