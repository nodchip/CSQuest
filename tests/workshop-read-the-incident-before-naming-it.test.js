import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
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

test('trial results determine advancement',()=>{
 const id="workshop-read-the-incident-before-naming-it";
 const trials=[[[["run"],"帳面へ入った記録とその人の許可"],[["case:task","run"],"どの札がいつ働いたか"],[["case:crowd","run"],"列の記録、止まった時刻"],[["case:bargain","run"],"誰が受け取ったか"]],[[["run"],"止まったが理由はまだ分からない"],[["fact:closed","run"],"台の不具合の記録がある"],[["fact:harm","run"],"責任者に渡し、ほかの記録と照合する"]],[[["run"],"担当に確かめる"],[["share:keeper","run"],"分かった事実を責任者へ渡す"],[["role:helper","run"],"割り当てられた控えを読む"]],[[["run"],"許可の範囲と見た事実と連絡先"],[["path:open","run"],"後から確かめた許可"],[["path:skip","run"],"判断した理由が辿れない"]]];
 for(const [stage,comparisons] of trials.entries()){
  const actions=[];
  assert.equal(replayWorkshopExperiment(id,stage,actions).done,false);
  for(const [i,[trial,expected]] of comparisons.entries()){
   actions.push(...trial);
   const view=replayWorkshopExperiment(id,stage,actions);
   assert.ok(view.observations.at(-1).includes(expected),view.observations.at(-1));
   assert.equal(view.done,i===comparisons.length-1);
  }
 }
});
