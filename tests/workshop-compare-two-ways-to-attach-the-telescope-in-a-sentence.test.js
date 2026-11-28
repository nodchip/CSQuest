import test from 'node:test';
import assert from 'node:assert/strict';
import {weightedCykTelescopeCases} from '../src/workshop-compare-two-ways-to-attach-the-telescope-in-a-sentence.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=weightedCykTelescopeCases;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,0]);
 assert.deepEqual(trials.attachments.run([trials.attachments.answer].flat()).plot.rows.map(r=>r[2]),["基本の動詞句0.6、旅人だけの目的語0.8、道具を付ける動詞句0.4","基本の動詞句0.6、目的語に道具をつける0.2、旅人だけの目的語0.8"]);
 assert.deepEqual(trials.viterbi.run([trials.viterbi.answer].flat()).plot.rows.map(r=>r[2]),[0.192,0.096]);
 assert.deepEqual(trials.inside.run([trials.inside.answer].flat()).plot.rows.map(r=>r[1]),["最大の重み0.192とその分割を残す","二構造の重みを足して0.288","0.192を0.288で割り、2/3"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-compare-two-ways-to-attach-the-telescope-in-a-sentence';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='read-meaning-in-the-words-and-their-context')?.available.includes(id)??false;
 assert.equal(visible(["workshop-show-who-is-answering-and-keep-the-choice-with-the-person"]),false);
 assert.equal(visible(["workshop-build-a-sentence-one-adjacent-span-at-a-time"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(weightedCykTelescopeCases).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
