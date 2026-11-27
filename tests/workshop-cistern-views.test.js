import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopCisternViewsTrials} from '../src/workshop-cistern-views.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopCisternViewsTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2,1]);
 assert.deepEqual(trials.stateless.run([0]).plot.rows.map(r=>r.slice(2)),[['fill','1'],['fill','2'],['fill','2']]);
 assert.deepEqual(trials.order.run([2]).plot.rows.map(r=>r.slice(1)),[['2','開放','満水','作業中'],['2','閉鎖','満水','閉鎖を確認']]);
 assert.deepEqual(trials.views.run([1]).plot.rows.at(-1),['release','2','閉鎖','満水','閉鎖を確認']);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-cistern-views';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='event-signals')?.available.includes(id)??false;
 assert.equal(visible(["workshop-brief-signals"]),false);
 assert.equal(visible(["workshop-two-news-sources"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopCisternViewsTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
