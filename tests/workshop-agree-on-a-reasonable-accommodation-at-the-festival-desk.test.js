import test from 'node:test';
import assert from 'node:assert/strict';
import {reasonableAccommodationAtFestival} from '../src/workshop-agree-on-a-reasonable-accommodation-at-the-festival-desk.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=reasonableAccommodationAtFestival;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["役割と開始条件を文字で確かめたい","短い案内と申し込み欄を用意できる","全体の説明を聞き取れない場合、順番を飛ばされる"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["改正法の施行日は2024年4月1日。事業者の合理的配慮の提供が義務になった","具体的な障壁、実現できる方法、過重な負担などを個別に考える","一般に使える設計を進めるときの技術的な手がかり"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-agree-on-a-reasonable-accommodation-at-the-festival-desk';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-hci-accessibility')?.available.includes(id)??false;
 assert.equal(visible(["workshop-map-direct-and-indirect-stakeholders-around-a-garden-route"]),false);
 assert.equal(visible(["workshop-compare-a-rest-reminder-with-a-choice-that-is-hard-to-refuse"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(reasonableAccommodationAtFestival).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
