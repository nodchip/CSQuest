import test from 'node:test';
import assert from 'node:assert/strict';
import {channelSharedStoreMedia} from '../src/workshop-choose-how-the-workshops-pass-a-value.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=channelSharedStoreMedia;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2,1]);
 assert.deepEqual(trials.channel.run([trials.channel.answer].flat()).plot.rows.map(r=>r[2]),["まだ伝言を開いていない","送った伝言は1のまま","1"]);
 assert.deepEqual(trials.shared.run([trials.shared.answer].flat()).plot.rows.map(r=>r[2]),["1","2"]);
 assert.deepEqual(trials.replica.run([trials.replica.answer].flat()).plot.rows.map(r=>r[2]),["1","1","2"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-choose-how-the-workshops-pass-a-value';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='communicate-between-workshops-and-devices')?.available.includes(id)??false;
 assert.equal(visible(["workshop-give-each-tally-keeper-a-mailbox"]),false);
 assert.equal(visible(["workshop-compare-the-workshops-two-new-computing-models"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(channelSharedStoreMedia).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
