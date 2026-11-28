import test from 'node:test';
import assert from 'node:assert/strict';
import {ThreeWaysToSegment} from '../src/workshop-split-pictures-by-brightness-boundaries-and-connected-regions.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=ThreeWaysToSegment;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2,1]);
 assert.deepEqual(trials.threshold.run([trials.threshold.answer].flat()).plot.rows.map(r=>r[2]),["全体が暗い","全体が明るい"]);
 assert.deepEqual(trials.edge.run([trials.edge.answer].flat()).plot.rows.map(r=>r[3]),["品物の縁に沿う明暗の変化"]);
 assert.deepEqual(trials.grow.run([trials.grow.answer].flat()).plot.rows.map(r=>r[2]),["つながる隣で、種の値との差が１以内"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-split-pictures-by-brightness-boundaries-and-connected-regions';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-ai-vision')?.available.includes(id)??false;
 assert.equal(visible(["workshop-keep-human-oversight-and-read-where-responsibility-lies"]),false);
 assert.equal(visible(["workshop-read-real-ink-samples-and-find-edges-with-neighbor-differences"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(ThreeWaysToSegment).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
