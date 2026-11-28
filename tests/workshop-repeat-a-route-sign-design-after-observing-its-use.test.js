import test from 'node:test';
import assert from 'node:assert/strict';
import {iterateAPrototypeForClosedRouteNotices} from '../src/workshop-repeat-a-route-sign-design-after-observing-its-use.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=iterateAPrototypeForClosedRouteNotices;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["西門が閉じた場合に、使える門を選ぶ","大きく『西門』『東門』だけを表示","架空の5人中2人は西門を選んだ"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["5人中4人が助けなしで東門を選べた","文字が読みづらかったと言う人がいた","暗い条件で、変更した文と表示を使い分けられるか"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-repeat-a-route-sign-design-after-observing-its-use';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-hci-design')?.available.includes(id)??false;
 assert.equal(visible(["workshop-try-two-paper-notices-before-building-a-routing-tool"]),false);
 assert.equal(visible(["workshop-choose-what-to-build-and-discard-after-a-notice-prototype"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(iterateAPrototypeForClosedRouteNotices).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
