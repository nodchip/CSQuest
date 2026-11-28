import test from 'node:test';
import assert from 'node:assert/strict';
import {crossPlatformSwipeExpectation} from '../src/workshop-compare-the-same-swipe-on-two-handheld-platforms.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=crossPlatformSwipeExpectation;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0]);
 assert.deepEqual(trials.system.run([trials.system.answer].flat()).plot.rows.map(r=>r[2]),["端の戻る操作などを先に使う","札の切り替え","前後のボタンがあり、タップできる"]);
 assert.deepEqual(trials.compare.run([trials.compare.answer].flat()).plot.rows.map(r=>r[2]),["他の条件を同じにする","他の条件を同じにする","画面の端と中央、異なる端末の設定"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-compare-the-same-swipe-on-two-handheld-platforms';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-git-interaction')?.available.includes(id)??false;
 assert.equal(visible(["workshop-make-a-list-of-commands-easy-to-select-with-different-pointing-devices"]),false);
 assert.equal(visible(["workshop-make-an-error-and-its-recovery-visible-without-relying-on-color"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(crossPlatformSwipeExpectation).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
