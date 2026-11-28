import test from 'node:test';
import assert from 'node:assert/strict';
import {noticePersonasAndAffectedPeople} from '../src/workshop-separate-who-uses-a-notice-from-who-is-affected.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=noticePersonasAndAffectedPeople;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[2]),["案内を直接使う","案内は見なくても影響を受ける","案内を更新する"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["『日が暮れる前なら探せる』","夕方に入口で足を止めた","暗くて札が読めなかったのかもしれない"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-separate-who-uses-a-notice-from-who-is-affected';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-hci-user')?.available.includes(id)??false;
 assert.equal(visible(["workshop-write-a-neutral-survey-and-interpret-who-did-not-answer"]),false);
 assert.equal(visible(["workshop-observe-a-usable-route-finding-task-and-check-your-explanation-of-the-problem"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(noticePersonasAndAffectedPeople).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
