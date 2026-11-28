import test from 'node:test';
import assert from 'node:assert/strict';
import {ArchiveModalAlignment} from '../src/workshop-match-a-description-to-a-picture-without-using-a-fixed-image-label.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=ArchiveModalAlignment;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0,2]);
 assert.deepEqual(trials.compare.run([trials.compare.answer].flat()).plot.rows.map(r=>r[3]),["—","4","4"]);
 assert.deepEqual(trials.training.run([trials.training.answer].flat()).plot.rows.map(r=>r[2]),["棚に油差しがある","橋に小さな灯がある"]);
 assert.deepEqual(trials.missing.run([trials.missing.answer].flat()).plot.rows.map(r=>r[2]),["灯のある橋"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-match-a-description-to-a-picture-without-using-a-fixed-image-label';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='read-meaning-in-the-words-and-their-context')?.available.includes(id)??false;
 assert.equal(visible(["workshop-carry-a-fading-record-of-earlier-words"]),false);
 assert.equal(visible(["workshop-use-the-right-earlier-words-with-masked-attention"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(ArchiveModalAlignment).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
