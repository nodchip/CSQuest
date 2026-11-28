import test from 'node:test';
import assert from 'node:assert/strict';
import {taskBasedDesignEvaluation} from '../src/workshop-observe-a-usable-route-finding-task-and-check-your-explanation-of-the-problem.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=taskBasedDesignEvaluation;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0]);
 assert.deepEqual(trials.task.run([trials.task.answer].flat()).plot.rows.map(r=>r[2]),["最初に見る場所、時刻、迷った箇所","教えた手順どおりに押すか","好みの感想だけ"]);
 assert.deepEqual(trials.evaluate.run([trials.evaluate.answer].flat()).plot.rows.map(r=>r[2]),["二人が時刻の欄と行き先の欄を取り違えた","一人は案内の言葉を普段使わないと話した","別の場面でも同じ言葉が伝わるか"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-observe-a-usable-route-finding-task-and-check-your-explanation-of-the-problem';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-hci-user')?.available.includes(id)??false;
 assert.equal(visible(["workshop-choose-interviews-observation-or-surveys-for-three-different-questions"]),false);
 assert.equal(visible(["workshop-write-a-neutral-survey-and-interpret-who-did-not-answer"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(taskBasedDesignEvaluation).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
