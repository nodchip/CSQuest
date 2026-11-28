import test from 'node:test';
import assert from 'node:assert/strict';
import {RecurrentNoticeTrace} from '../src/workshop-carry-a-fading-record-of-earlier-words.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=RecurrentNoticeTrace;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2,1]);
 assert.deepEqual(trials.memory.run([trials.memory.answer].flat()).plot.rows.map(r=>r[3]),["1.5","1"]);
 assert.deepEqual(trials.order.run([trials.order.answer].flat()).plot.rows.map(r=>r[2]),["1","2"]);
 assert.deepEqual(trials.decay.run([trials.decay.answer].flat()).plot.rows.map(r=>r[2]),["1/2","1/4","1/16"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-carry-a-fading-record-of-earlier-words';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='read-meaning-in-the-words-and-their-context')?.available.includes(id)??false;
 assert.equal(visible(["workshop-keep-a-negation-in-translation-even-when-word-overlap-is-high"]),false);
 assert.equal(visible(["workshop-fit-word-weights-to-the-training-notices-and-classify-new-ones"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(RecurrentNoticeTrace).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
