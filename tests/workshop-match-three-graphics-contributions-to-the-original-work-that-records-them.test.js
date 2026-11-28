import test from 'node:test';
import assert from 'node:assert/strict';
import {graphicsContributorsCatalogue} from '../src/workshop-match-three-graphics-contributions-to-the-original-work-that-records-them.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=graphicsContributorsCatalogue;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2]);
 assert.deepEqual(trials.historic.run([trials.historic.answer].flat()).plot.rows.map(r=>r[2]),["画面に直接描いた形や関係を計算機とやりとりする","光線をたどり、反射や屈折を含む像を描く","動作を記録する仕組みを、障害のある制作者と設計する研究"]);
 assert.deepEqual(trials.credit.run([trials.credit.answer].flat()).plot.rows.map(r=>r[2]),["その後にどこで使われたか","誰が何を作り、どのように試したか","元の資料と違う点がないか"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-match-three-graphics-contributions-to-the-original-work-that-records-them';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-git-sep')?.available.includes(id)??false;
 assert.equal(visible(["workshop-compare-missed-face-matches-across-test-conditions-without-assuming-a-cause"]),false);
 assert.equal(visible(["workshop-separate-permissions-for-training-images-from-publication-of-generated-images"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(graphicsContributorsCatalogue).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
