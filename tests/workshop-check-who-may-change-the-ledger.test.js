import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopCheckWhoMayChangeTheLedgerTrials} from '../src/workshop-check-who-may-change-the-ledger.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopCheckWhoMayChangeTheLedgerTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2,1,0]);
 assert.deepEqual(trials.surface.run([trials.surface.answer].flat()).plot.rows.map(r=>r[1]),["ファイルを開く依頼","権限の大きいサービスの依頼","ドライバが受けた仕事"]);
 assert.deepEqual(trials.grant.run([trials.grant.answer].flat()).plot.rows.map(r=>r[2]),["許可","拒否","拒否","許可"]);
 assert.deepEqual(trials.defenses.run([trials.defenses.answer].flat()).plot.rows.map(r=>r[0]),["許可のない利用者が別の人の台帳を要求","受け取った記録の形式や量に誤りがある","装置が割当て外の記憶に触れる","権限の変更が職場で起きた"]);
 assert.deepEqual(trials.evidence.run([trials.evidence.answer].flat()).plot.rows.map(r=>r[0]),["許可された利用者の通常作業","許可されていない役と誤った形式の依頼","役の変更と元に戻す操作"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-check-who-may-change-the-ledger';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='inside-the-operating-system')?.available.includes(id)??false;
 assert.equal(visible(["workshop-return-the-ledger-through-the-gate"]),false);
 assert.equal(visible(["workshop-measure-the-cost-of-crossing-the-gate"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopCheckWhoMayChangeTheLedgerTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
