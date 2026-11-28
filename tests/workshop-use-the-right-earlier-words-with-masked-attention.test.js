import test from 'node:test';
import assert from 'node:assert/strict';
import {MaskedArchiveAttention} from '../src/workshop-use-the-right-earlier-words-with-masked-attention.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=MaskedArchiveAttention;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,0]);
 assert.deepEqual(trials.weights.run([trials.weights.answer].flat()).plot.rows.map(r=>r[3]),["はい","はい","いいえ"]);
 assert.deepEqual(trials.position.run([trials.position.answer].flat()).plot.rows.map(r=>r[3]),["ユリ","ミナ"]);
 assert.deepEqual(trials.layers.run([trials.layers.answer].flat()).plot.rows.map(r=>r[1]),["異なる写像から query・key・value を作る","新しい結果を前の表現に足す","各位置の特徴を変換する"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-use-the-right-earlier-words-with-masked-attention';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='read-meaning-in-the-words-and-their-context')?.available.includes(id)??false;
 assert.equal(visible(["workshop-fit-word-weights-to-the-training-notices-and-classify-new-ones"]),false);
 assert.equal(visible(["workshop-carry-a-fading-record-of-earlier-words"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(MaskedArchiveAttention).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
