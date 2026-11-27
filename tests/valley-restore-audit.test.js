import test from 'node:test';
import assert from 'node:assert/strict';
import {valleyRestoreAuditTrials} from '../src/valley-restore-audit.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {valleyQuestGroups} from '../src/valley-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=valleyRestoreAuditTrials;
 assert.deepEqual(Object.values(trials).map(trial=>trial.answer),[[0,1,3],1,2,0,1]);
 for(let mask=0;mask<16;mask++){
  const selected=Array.from({length:4},(_,index)=>index).filter(index=>mask&(1<<index));
  assert.equal(trials.plan.run(selected).ok,mask===11);
 }
 assert.deepEqual(trials.read.run([1]).plot.rows.slice(1,3),[['09:10','見習い／閲覧','拒否／1件'],['09:12','受付／抽出','許可／50件']]);
 assert.deepEqual(trials.preserve.run([2]).plot.rows.map(row=>row[1]),['元にも控えにも残らない','控えだけに残る','元にも控えにも残らない']);
 assert.match(trials.integrity.run([0]).lines[0],/取引/);
 assert.match(trials.recovery.run([1]).lines[0],/隔離/);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='valley-restore-audit';
 const visible=done=>unlockedQuestGroups(valleyQuestGroups(done,true),questGroupPlans.valley,done).find(group=>group.id==='restore-audit')?.available.includes(id)??false;
 assert.equal(visible(["valley-private-counter"]),false);
 assert.equal(visible(["valley-private-counter","valley-record-protection"]),true);
 assert.equal(newEntrances[id].scenarios.length,5);
 Object.values(valleyRestoreAuditTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
