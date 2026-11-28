import test from 'node:test';
import assert from 'node:assert/strict';
import {assistiveToolsForWayfinding} from '../src/workshop-match-wayfinding-barriers-to-assistive-tools-and-clear-controls.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=assistiveToolsForWayfinding;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[2]),["意味のある見出し、操作名と状態","画面幅を狭めても折り返す文字","キーで到達し決定できる操作"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["名前・役割・状態が渡る設計かを調べる","焦点が見えるか、順番と操作を調べる","目的を完了できるか、望む操作で調べる"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-match-wayfinding-barriers-to-assistive-tools-and-clear-controls';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-hci-accessibility')?.available.includes(id)??false;
 assert.equal(visible(["workshop-agree-on-a-reasonable-accommodation-at-the-festival-desk"]),false);
 assert.equal(visible(["workshop-design-one-route-notice-that-works-in-several-conditions"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(assistiveToolsForWayfinding).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
