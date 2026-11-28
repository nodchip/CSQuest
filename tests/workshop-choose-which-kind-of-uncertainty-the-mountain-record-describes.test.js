import test from 'node:test';
import assert from 'node:assert/strict';
import {uncertaintyMeasuresAndMembershipCases} from '../src/workshop-choose-which-kind-of-uncertainty-the-mountain-record-describes.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=uncertaintyMeasuresAndMembershipCases;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,0]);
 assert.deepEqual(trials.compare.run([trials.compare.answer].flat()).plot.rows.map(r=>r[2]),["1.00","0.70","0.20"]);
 assert.deepEqual(trials.combine.run([trials.combine.answer].flat()).plot.rows.map(r=>r[2]),["0.60","0.70","0.30"]);
 assert.deepEqual(trials.membership.run([trials.membership.answer].flat()).plot.rows.map(r=>r[1]),["まだ天気を観測していない。霧が出る見込みを表す","観測した霧の程度を、段階のある言葉に写す","根拠に合う範囲や候補を示し、どんな情報が不足しているか明示する"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-choose-which-kind-of-uncertainty-the-mountain-record-describes';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='make-claims-and-follow-their-evidence')?.available.includes(id)??false;
 assert.equal(visible(["workshop-ask-for-a-reachable-gate-or-for-a-complete-consistent-plan"]),false);
 assert.equal(visible(["workshop-diagnose-the-mill-with-a-rule-a-case-and-a-component-model"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(uncertaintyMeasuresAndMembershipCases).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
