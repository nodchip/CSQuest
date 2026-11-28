import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopReadTheIncidentBeforeNamingItTrials} from '../src/workshop-read-the-incident-before-naming-it.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopReadTheIncidentBeforeNamingItTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,2,[2,0,1]]);
 assert.deepEqual(trials.reports.run([trials.reports.answer].flat()).plot.rows.map(r=>r[2]),["不正アクセス","不正指令電磁的記録に関する罪","電子計算機損壊等業務妨害","電子計算機使用詐欺"]);
 assert.deepEqual(trials.confirmation.run([trials.confirmation.answer].flat()).plot.rows.map(r=>r[2]),["故障か、第三者による妨害か","どの人が実行したか、意図は何か","誤りか、財産上の利益を得る行為か"]);
 assert.deepEqual(trials.consent.run([trials.consent.answer].flat()).plot.rows.map(r=>r[1]),["自分の権限の範囲と対象","権限を与えられる人、対象、期間、許可された操作","自分では開かず、正規の管理者に連絡する"]);
 assert.deepEqual(trials.response.run([trials.response.answer].flat()).plot.rows.map(r=>r[0]),["1","2","3"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-read-the-incident-before-naming-it';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='plan-and-share-the-workshop')?.available.includes(id)??false;
 assert.equal(visible(["workshop-whose-work-may-we-share"]),false);
 assert.equal(visible(["workshop-share-with-the-right-terms"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopReadTheIncidentBeforeNamingItTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
