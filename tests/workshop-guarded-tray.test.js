import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopGuardedTrayTrials} from '../src/workshop-guarded-tray.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopGuardedTrayTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2,1]);
 assert.equal(trials.monitor.run([1]).plot.rows[1][2],'待つ間は放す');
 assert.deepEqual(trials.guard.run([0]).plot.rows.map(r=>r[2]),['条件が偽なのでまた待つ','条件が真なので一つ受取り']);
 assert.equal(trials.lock.run([2]).plot.rows[1][2],'鍵を得るまで中に入れない');
 assert.deepEqual(trials.life.run([1]).plot.rows.map(r=>r[1]),['未開始','条件の待機中','鍵を取り直して続行','終了']);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-guarded-tray';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='parallel-work')?.available.includes(id)??false;
 assert.equal(visible(["workshop-waiting-results"]),false);
 assert.equal(visible(["workshop-confirmed-parcels"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopGuardedTrayTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
