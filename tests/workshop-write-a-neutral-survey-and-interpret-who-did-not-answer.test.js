import test from 'node:test';
import assert from 'node:assert/strict';
import {surveyQuestionAndNonresponse} from '../src/workshop-write-a-neutral-survey-and-interpret-who-did-not-answer.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=surveyQuestionAndNonresponse;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1]);
 assert.deepEqual(trials.question.run([trials.question.answer].flat()).plot.rows.map(r=>r[2]),["見つけた／見つけられなかった／調べなかった","はい／いいえ","はい／いいえ"]);
 assert.deepEqual(trials.nonresponse.run([trials.nonresponse.answer].flat()).plot.rows.map(r=>r[2]),["回答８人、６人","回答２人、１人","回答10人、７人"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-write-a-neutral-survey-and-interpret-who-did-not-answer';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-hci-user')?.available.includes(id)??false;
 assert.equal(visible(["workshop-observe-an-early-prototype-and-repeat-the-design-after-a-change"]),false);
 assert.equal(visible(["workshop-choose-interviews-observation-or-surveys-for-three-different-questions"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(surveyQuestionAndNonresponse).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
