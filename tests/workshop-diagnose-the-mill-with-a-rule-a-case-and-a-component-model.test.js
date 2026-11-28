import test from 'node:test';
import assert from 'node:assert/strict';
import {millThreeDiagnosisMethodsCases} from '../src/workshop-diagnose-the-mill-with-a-rule-a-case-and-a-component-model.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=millThreeDiagnosisMethodsCases;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2,1]);
 assert.deepEqual(trials.rules.run([trials.rules.answer].flat()).plot.rows.map(r=>r[2]),["灯り側の道具を調べる","接続部分を調べる"]);
 assert.deepEqual(trials.cases.run([trials.cases.answer].flat()).plot.rows.map(r=>r[2]),["同じ種類の留め具かを確認","今回の追加の観測と合うか確かめる","次の仕事の事例として残す"]);
 assert.deepEqual(trials.model.run([trials.model.answer].flat()).plot.rows.map(r=>r[2]),["共通動力は働いていると考える","この模型では留め具で止まっていない","灯り石の異常が観測と両立"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-diagnose-the-mill-with-a-rule-a-case-and-a-component-model';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='make-claims-and-follow-their-evidence')?.available.includes(id)??false;
 assert.equal(visible(["workshop-track-what-a-door-action-changes-and-when-a-track-is-shared"]),false);
 assert.equal(visible(["workshop-ask-for-a-reachable-gate-or-for-a-complete-consistent-plan"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(millThreeDiagnosisMethodsCases).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
