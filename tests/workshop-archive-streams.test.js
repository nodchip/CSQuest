import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopArchiveStreamsTrials} from '../src/workshop-archive-streams.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopArchiveStreamsTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,2]);
 assert.deepEqual(trials.write.run([1]).plot.rows.map(r=>r[2]),['lamp','lamp、oil','reed']);
 assert.deepEqual(trials.failure.run([2]).plot.rows.map(r=>r.slice(1)),[['失敗','ファイルが存在しない','存在しない'],['失敗','既存ファイルを保護','lamp'],['成功','新規作成','new']]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-archive-streams';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='script-tools')?.available.includes(id)??false;
 assert.equal(visible(["workshop-pipe-status"]),false);
 assert.equal(visible(["workshop-courier-environment"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(workshopArchiveStreamsTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
