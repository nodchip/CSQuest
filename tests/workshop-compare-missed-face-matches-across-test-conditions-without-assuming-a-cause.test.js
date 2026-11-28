import test from 'node:test';
import assert from 'node:assert/strict';
import {imageProcessingErrorDifferences} from '../src/workshop-compare-missed-face-matches-across-test-conditions-without-assuming-a-cause.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=imageProcessingErrorDifferences;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1]);
 assert.deepEqual(trials.rates.run([trials.rates.answer].flat()).plot.rows.map(r=>r[2]),["2組","8組","10組"]);
 assert.deepEqual(trials.causes.run([trials.causes.answer].flat()).plot.rows.map(r=>r[2]),["明るさと露出をそろえて再試験","一つの条件だけが原因だと断定しない","人が別に確認でき、異議を伝えられるようにする"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-compare-missed-face-matches-across-test-conditions-without-assuming-a-cause';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-git-sep')?.available.includes(id)??false;
 assert.equal(visible(["workshop-offer-a-quiet-mode-without-demanding-private-health-records"]),false);
 assert.equal(visible(["workshop-check-the-source-of-a-suspicious-image-before-accepting-its-claim"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(imageProcessingErrorDifferences).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
