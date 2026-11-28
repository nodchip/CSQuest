import test from 'node:test';
import assert from 'node:assert/strict';
import {NoticeRetrievalModel} from '../src/workshop-rank-notices-by-rare-words-and-measure-what-was-missed.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=NoticeRetrievalModel;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0,2]);
 assert.deepEqual(trials.weights.run([trials.weights.answer].flat()).plot.rows.map(r=>r[3]),["ln(4)","0","ln(2)"]);
 assert.deepEqual(trials.cosine.run([trials.cosine.answer].flat()).plot.rows.map(r=>r[3]),["√2","√5","3"]);
 assert.deepEqual(trials.quality.run([trials.quality.answer].flat()).plot.rows.map(r=>r[3]),["4","4"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-rank-notices-by-rare-words-and-measure-what-was-missed';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='read-meaning-in-the-words-and-their-context')?.available.includes(id)??false;
 assert.equal(visible(["workshop-count-tagged-words-across-language-archives"]),false);
 assert.equal(visible(["workshop-reserve-a-chance-for-an-unseen-word-and-follow-hidden-tags"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(NoticeRetrievalModel).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
