import test from 'node:test';
import assert from 'node:assert/strict';
import {universalRouteNotice} from '../src/workshop-design-one-route-notice-that-works-in-several-conditions.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=universalRouteNotice;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[2]),["目で確認できる案内","よく見える表示と別形式の説明","わずかな操作で迂回路が分かる"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["押すための力と回数を比べる","立位と座位から届く所を確認","色、音、文字のどれか一つだけに依存していないかを見る"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-design-one-route-notice-that-works-in-several-conditions';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-hci-accessibility')?.available.includes(id)??false;
 assert.equal(visible(["workshop-compare-a-rest-reminder-with-a-choice-that-is-hard-to-refuse"]),false);
 assert.equal(visible(["workshop-agree-on-a-reasonable-accommodation-at-the-festival-desk"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(universalRouteNotice).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
