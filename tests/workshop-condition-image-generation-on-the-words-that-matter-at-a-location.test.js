import test from 'node:test';
import assert from 'node:assert/strict';
import {LatentImageCrossAttention} from '../src/workshop-condition-image-generation-on-the-words-that-matter-at-a-location.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=LatentImageCrossAttention;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2,1]);
 assert.deepEqual(trials.latent.run([trials.latent.answer].flat()).plot.rows.map(r=>r[2]),["言葉ごとの数の表現","乱れを減らした表現","見られる画素の絵"]);
 assert.deepEqual(trials.cross.run([trials.cross.answer].flat()).plot.rows.map(r=>r[2]),["9","0"]);
 assert.deepEqual(trials.check.run([trials.check.answer].flat()).plot.rows.map(r=>r[2]),["足場が描かれた","舟が橋の脇にずれた"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-condition-image-generation-on-the-words-that-matter-at-a-location';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-ai-social-effects')?.available.includes(id)??false;
 assert.equal(visible(["workshop-keep-power-outages-missing-and-build-an-hourly-record"]),false);
 assert.equal(visible(["workshop-test-power-predictions-by-time-and-check-the-cost-of-missed-peaks"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(LatentImageCrossAttention).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
