import test from 'node:test';
import assert from 'node:assert/strict';
import {travelerAndDesignerNeeds} from '../src/workshop-learn-what-travelers-need-before-replacing-their-route-notices.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=travelerAndDesignerNeeds;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1]);
 assert.deepEqual(trials.assumptions.run([trials.assumptions.answer].flat()).plot.rows.map(r=>r[2]),["検索結果を早く並べる","最後に確かめた出発時刻を読み直す","離れても便の変更が読める"]);
 assert.deepEqual(trials.needs.run([trials.needs.answer].flat()).plot.rows.map(r=>r[2]),["通信できない場所でも必要","更新の食い違いを見つける","掲示の版と掲示した時刻を入れる"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-learn-what-travelers-need-before-replacing-their-route-notices';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-hci-user')?.available.includes(id)??false;
 assert.equal(visible(["workshop-separate-permissions-for-training-images-from-publication-of-generated-images"]),false);
 assert.equal(visible(["workshop-match-three-graphics-contributions-to-the-original-work-that-records-them"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(travelerAndDesignerNeeds).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
