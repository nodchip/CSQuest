import test from 'node:test';
import assert from 'node:assert/strict';
import {WorkshopLearningForms} from '../src/workshop-choose-the-learning-style-and-tell-ai-from-deep-learning.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=WorkshopLearningForms;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2,1]);
 assert.deepEqual(trials.forms.run([trials.forms.answer].flat()).plot.rows.map(r=>r[2]),["新しい札の係","一度ごとの指示なしで運ぶ方針","自然にできるまとまり"]);
 assert.deepEqual(trials.families.run([trials.families.answer].flat()).plot.rows.map(r=>r[1]),["地図と決まった探索を使い、手本から重みは学ばない","正解付きの手本から分け方を学ぶ","画像から特徴を作る各層を学ぶ"]);
 assert.deepEqual(trials.generate.run([trials.generate.answer].flat()).plot.rows.map(r=>r[2]),["係の候補","選んだ語を足しながら作る続き"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-choose-the-learning-style-and-tell-ai-from-deep-learning';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-ai-machine-learning')?.available.includes(id)??false;
 assert.equal(visible(["workshop-audit-data-access-and-make-human-supervision-able-to-intervene"]),false);
 assert.equal(visible(["workshop-compare-inference-energy-emissions-and-the-rest-of-the-lifecycle"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(WorkshopLearningForms).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
