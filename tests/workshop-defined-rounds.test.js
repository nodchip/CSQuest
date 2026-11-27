import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopDefinedRoundsTrials} from '../src/workshop-defined-rounds.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopDefinedRoundsTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2]);
 assert.deepEqual(trials.checking.run([trials.checking.answer].flat()).plot.rows.map(r=>r[2]),["1","1","3"]);
 assert.deepEqual(trials.control.run([trials.control.answer].flat()).plot.rows.map(r=>r[2]),["記録","今回だけ飛ばす","記録","ここで終了","ここには進まない"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-defined-rounds';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='language-choices')?.available.includes(id)??false;
 assert.equal(visible(["workshop-changing-language-needs"]),false);
 assert.equal(visible(["workshop-consistent-defaults"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(workshopDefinedRoundsTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
