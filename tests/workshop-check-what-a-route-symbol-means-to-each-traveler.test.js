import test from 'node:test';
import assert from 'node:assert/strict';
import {interpretRouteSymbolsAcrossCultures} from '../src/workshop-check-what-a-route-symbol-means-to-each-traveler.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=interpretRouteSymbolsAcrossCultures;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[2]),["希望する言語と置き場の印","閉鎖と迂回が伝わる表現","初めて通る人にも伝わるか"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["記号、希望言語の説明、迂回先を組み合わせ、別の参加者も試す","最初の旅人の解釈だけを採り、記号を広める","読めるのであれば記号だけでよいと決めて調べない"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-check-what-a-route-symbol-means-to-each-traveler';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-hci-user')?.available.includes(id)??false;
 assert.equal(visible(["workshop-redesign-a-map-for-two-different-travel-conditions"]),false);
 assert.equal(visible(["workshop-set-a-festival-time-and-format-it-for-each-reader"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(interpretRouteSymbolsAcrossCultures).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
