import test from 'node:test';
import assert from 'node:assert/strict';
import {guideIncidentEvidenceTrials} from '../src/guide-incident-evidence.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {lateRegionQuestGroups} from '../src/late-region-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=guideIncidentEvidenceTrials;
 assert.deepEqual(Object.values(trials).map(trial=>trial.answer),[0,1,2,1,0,2]);
 assert.match(trials.theft.run([0]).lines[0],/次の詐欺/);
 assert.equal(trials.theft.run([1]).ok,false);
 assert.equal(trials.money.run([1]).plot.rows.length,4);
 assert.match(trials.protest.run([2]).lines[0],/声明の出どころ/);
 assert.match(trials.intimidation.run([1]).lines[0],/事実と定義/);
 assert.equal(trials.redress.run([1]).ok,false);
 assert.match(trials.redress.run([0]).lines[0],/条件付きで民事/);
 assert.equal(trials.redress.run([0]).plot.rows.length,3);
 assert.match(trials.report.run([2]).lines[0],/必要な先/);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='guide-incident-evidence';
 const visible=done=>unlockedQuestGroups(lateRegionQuestGroups('guide',done,false),questGroupPlans.guide,done).find(group=>group.id==='local-62')?.available.includes(id)??false;
 assert.equal(visible(["guide-festival-cultures","guide-trusted-reports"]),false);
 assert.equal(visible(["guide-festival-cultures","guide-trusted-reports","guide-service-continuity"]),true);
 assert.equal(newEntrances[id].scenarios.length,6);
 Object.values(guideIncidentEvidenceTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
