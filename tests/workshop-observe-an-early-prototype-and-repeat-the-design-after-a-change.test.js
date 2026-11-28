import test from 'node:test';
import assert from 'node:assert/strict';
import {formativePrototypeCycle} from '../src/workshop-observe-an-early-prototype-and-repeat-the-design-after-a-change.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=formativePrototypeCycle;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0]);
 assert.deepEqual(trials.early.run([trials.early.answer].flat()).plot.rows.map(r=>r[2]),["資料を選択の前に置く","次の行動の名前と位置を見直す","どこで止まったかを比べる"]);
 assert.deepEqual(trials.loop.run([trials.loop.answer].flat()).plot.rows.map(r=>r[2]),["仮の要求と根拠","観察、変更した版、理由","残る課題と次に調べること"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-observe-an-early-prototype-and-repeat-the-design-after-a-change';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-hci-user')?.available.includes(id)??false;
 assert.equal(visible(["workshop-match-three-graphics-contributions-to-the-original-work-that-records-them"]),false);
 assert.equal(visible(["workshop-learn-what-travelers-need-before-replacing-their-route-notices"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(formativePrototypeCycle).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
