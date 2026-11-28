import test from 'node:test';
import assert from 'node:assert/strict';
import {testHarborControlEffectiveness} from '../src/workshop-trace-security-controls-to-requirements-and-check-rejected-and-allowed-actions.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=testHarborControlEffectiveness;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["公開用時刻の読取りだけを用意","実際に変更を受ける側で今の当番を認可","変更時刻、許可を決めた記録、必要な識別情報を保護して残す"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["時刻を表示できた。名簿は送られない","変更を拒否。時刻は変わらない","担当便の時刻を更新。履歴が保護された場所に記録","まだ試していない"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-trace-security-controls-to-requirements-and-check-rejected-and-allowed-actions';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-sec-engineering')?.available.includes(id)??false;
 assert.equal(visible(["workshop-build-a-threat-model-from-assets-trust-boundaries-and-verified-observations"]),false);
 assert.equal(visible(["workshop-compare-ferry-safeguards-by-time-cost-and-remaining-risk"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(testHarborControlEffectiveness).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
