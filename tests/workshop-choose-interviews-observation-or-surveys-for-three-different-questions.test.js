import test from 'node:test';
import assert from 'node:assert/strict';
import {interviewAndNeedsAssessment} from '../src/workshop-choose-interviews-observation-or-surveys-for-three-different-questions.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=interviewAndNeedsAssessment;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2]);
 assert.deepEqual(trials.interview.run([trials.interview.answer].flat()).plot.rows.map(r=>r[2]),["順、使った道具、困った事実を聞く","新しい案内を好むと言わせやすい","使いやすさの理由や場面が曖昧"]);
 assert.deepEqual(trials.compare.run([trials.compare.answer].flat()).plot.rows.map(r=>r[2]),["詳しい面接","現場での観察や一緒に作業して聞く方法","調べる集団と招待の範囲を決めた質問紙"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-choose-interviews-observation-or-surveys-for-three-different-questions';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-hci-user')?.available.includes(id)??false;
 assert.equal(visible(["workshop-learn-what-travelers-need-before-replacing-their-route-notices"]),false);
 assert.equal(visible(["workshop-observe-an-early-prototype-and-repeat-the-design-after-a-change"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(interviewAndNeedsAssessment).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
