import test from 'node:test';
import assert from 'node:assert/strict';
import {aiExhibitionResearchCases} from '../src/workshop-match-three-ai-research-examples-to-their-tasks.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=aiExhibitionResearchCases;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2,1]);
 assert.deepEqual(trials.tasks.run([trials.tasks.answer].flat()).plot.rows.map(r=>r[3]),["気象変数と予報の先の長さごとに既存予報と比較","音声認識のデータで転記の誤りを比較","所定の幾何問題30問のうち25問を解いた"]);
 assert.deepEqual(trials.families.run([trials.families.answer].flat()).plot.rows.map(r=>r[2]),["AIで使う手法。データから学習するとは限らない","機械学習","深層学習"]);
 assert.deepEqual(trials.verification.run([trials.verification.answer].flat()).plot.rows.map(r=>r[1]),["その地形・地点・極端な現象での予報の誤差","聞き取りにくい話者や騒音、言語での転記の誤り","対象の分野の規則で各手順の妥当性を検証"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-match-three-ai-research-examples-to-their-tasks';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='recognize-where-intelligent-tools-can-help')?.available.includes(id)??false;
 assert.equal(visible(["workshop-check-when-and-where-the-bridge-report-was-made"]),false);
 assert.equal(visible(["workshop-compare-work-and-stake-before-adopting-a-shared-ledger"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(aiExhibitionResearchCases).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
