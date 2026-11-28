import test from 'node:test';
import assert from 'node:assert/strict';
import {resourcePlacementAndStealing} from '../src/workshop-move-waiting-jobs-to-the-first-free-workbench.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=resourcePlacementAndStealing;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,2]);
 assert.deepEqual(trials.steal.run([trials.steal.answer].flat()).plot.rows.map(r=>r[3]),["8","6"]);
 assert.deepEqual(trials.deadline.run([trials.deadline.answer].flat()).plot.rows.map(r=>r[1]),["余裕がある","余裕がある","刻み2"]);
 assert.deepEqual(trials.capacity.run([trials.capacity.answer].flat()).plot.rows.map(r=>r[1]),["別の仕事を引き受けられるか","仕事を移す時の費用と、ほかの仕事が使う容量","手元で進む仕事がないか"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-move-waiting-jobs-to-the-first-free-workbench';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='build-parallel-and-distributed-algorithms')?.available.includes(id)??false;
 assert.equal(visible(["workshop-split-the-guilds-logic-puzzle-into-two-cases"]),false);
 assert.equal(visible(["workshop-trace-four-rays-against-the-glass-sphere"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(resourcePlacementAndStealing).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
