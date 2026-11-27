import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopConfirmedParcelsTrials} from '../src/workshop-confirmed-parcels.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopConfirmedParcelsTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2,1]);
 assert.deepEqual(trials.retry.run([2]).plot.rows,[['41','在庫を更新する','1','返信が届かない'],['41','記録を読み直す','1','41 を受信'],['42','在庫を更新する','0','42 を受信']]);
 assert.match(trials.channel.run([0]).plot.rows[1][2],/満杯/);
 assert.match(trials.correlation.run([1]).plot.rows[2][1],/42を確認/);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-confirmed-parcels';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='parallel-work')?.available.includes(id)??false;
 assert.equal(visible(["workshop-two-tower-accord"]),false);
 assert.equal(visible(["workshop-waiting-results"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopConfirmedParcelsTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
