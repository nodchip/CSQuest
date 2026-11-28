import test from 'node:test';
import assert from 'node:assert/strict';
import {WorkshopLearningLicenseTerms} from '../src/workshop-check-data-and-model-license-conditions-before-using-or-sharing-them.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=WorkshopLearningLicenseTerms;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0,2]);
 assert.deepEqual(trials.terms.run([trials.terms.answer].flat()).plot.rows.map(r=>r[1]),["CC BY 4.0。共有・改変する場合は、出典や変更を示す","出典を示す。データを再配布するときは同じ条件。商用・収益目的は許可が必要"]);
 assert.deepEqual(trials.stages.run([trials.stages.answer].flat()).plot.rows.map(r=>r[2]),["用途と共有の条件","それぞれの提供条件","どの部分を何とともに公開するか"]);
 assert.deepEqual(trials.change.run([trials.change.answer].flat()).plot.rows.map(r=>r[1]),["出典、許された目的と共有の形","元資料や重みの条件、用途が変わった場合の許可"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-check-data-and-model-license-conditions-before-using-or-sharing-them';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-ai-machine-learning')?.available.includes(id)??false;
 assert.equal(visible(["workshop-read-real-recommender-data-with-privacy-and-coverage-in-mind"]),false);
 assert.equal(visible(["workshop-explain-fairness-and-privacy-from-sampling-through-reporting"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(WorkshopLearningLicenseTerms).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
