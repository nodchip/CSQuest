import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopTrackTheSlowPathTrials} from '../src/workshop-track-the-slow-path.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopTrackTheSlowPathTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,2,0,1]);
 assert.deepEqual(trials.paths.run([trials.paths.answer].flat()).plot.rows.map(r=>r[3]),["12","20","12"]);
 assert.deepEqual(trials.instructions.run([trials.instructions.answer].flat()).plot.rows.map(r=>r[2]),["4","5","4"]);
 assert.deepEqual(trials.instructions.run([trials.instructions.answer].flat()).plot.rows.map(r=>r[3]),["1","3","3"]);
 assert.deepEqual(trials.page.run([trials.page.answer].flat()).plot.rows.map(r=>r[1]),["そのキャッシュ","下のキャッシュや主記憶","OSがページを読み、割当てを更新"]);
 assert.deepEqual(trials.cost.run([trials.cost.answer].flat()).plot.rows.map(r=>r[3]),["9980","200","1000000","1010180"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-track-the-slow-path';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='trust-the-workshop-copy')?.available.includes(id)??false;
 assert.equal(visible(["workshop-the-work-that-cannot-be-shared"]),false);
 assert.equal(visible(["workshop-how-much-more-work"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopTrackTheSlowPathTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
