import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopChecksAtTheBoundaryTrials} from '../src/workshop-checks-at-the-boundary.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopChecksAtTheBoundaryTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2,1]);
 assert.deepEqual(trials.bounds.run([trials.bounds.answer].flat()).plot.rows.map(r=>r[2]),["4","7","値なし"]);
 assert.deepEqual(trials.lifetime.run([trials.lifetime.answer].flat()).plot.rows.map(r=>r[1]),["受け入れる","受け入れる","コンパイル時に拒否"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-checks-at-the-boundary';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='design-principles')?.available.includes(id)??false;
 assert.equal(visible(["workshop-choose-a-verification-method"]),false);
 assert.equal(visible(["workshop-four-design-questions"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopChecksAtTheBoundaryTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
