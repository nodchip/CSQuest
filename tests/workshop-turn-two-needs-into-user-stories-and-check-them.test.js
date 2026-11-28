import test from 'node:test';
import assert from 'node:assert/strict';
import {turnNeedsIntoStories} from '../src/workshop-turn-two-needs-into-user-stories-and-check-them.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=turnNeedsIntoStories;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["夜に荷を運ぶ配達人","雨で紙の地図を開きづらい","閉じる前に別の入口に着く"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["『変更したことを確かめたい』","掲示先は西門と東門の二か所","西門を閉じて、二つの表示を確かめる"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-turn-two-needs-into-user-stories-and-check-them';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-hci-user')?.available.includes(id)??false;
 assert.equal(visible(["workshop-observe-a-usable-route-finding-task-and-check-your-explanation-of-the-problem"]),false);
 assert.equal(visible(["workshop-separate-who-uses-a-notice-from-who-is-affected"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(turnNeedsIntoStories).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
