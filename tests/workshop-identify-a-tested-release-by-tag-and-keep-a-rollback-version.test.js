import test from 'node:test';
import assert from 'node:assert/strict';
import {releaseTagAndRollback} from '../src/workshop-identify-a-tested-release-by-tag-and-keep-a-rollback-version.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=releaseTagAndRollback;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[2]),["基準として選んだコミットを指す","検査をこれから行う候補","どの成果を使ったか、後で照合"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["配布した成果と、その前の検査済み版","古い版の形式が新しい保存に対応するか","直して届けるまで、使う人に何を知らせるか"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-identify-a-tested-release-by-tag-and-keep-a-rollback-version';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-se-tools')?.available.includes(id)??false;
 assert.equal(visible(["workshop-choose-a-branching-strategy-and-compare-centralized-and-distributed-work"]),false);
 assert.equal(visible(["workshop-compare-git-merge-and-rebase-with-the-same-final-tree"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(releaseTagAndRollback).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
