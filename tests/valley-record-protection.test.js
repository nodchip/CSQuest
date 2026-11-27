import test from 'node:test';
import assert from 'node:assert/strict';
import {valleyRecordProtectionTrials} from '../src/valley-record-protection.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {valleyQuestGroups} from '../src/valley-quest-groups.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=valleyRecordProtectionTrials;
 assert.deepEqual(Object.values(trials).map(trial=>trial.answer),[[0,2,3],2,0,1]);
 for(let mask=0;mask<16;mask++){
  const selected=Array.from({length:4},(_,index)=>index).filter(index=>mask&(1<<index));
  assert.equal(trials.stages.run(selected).ok,mask===13);
 }
 assert.deepEqual(trials.stages.run([0,2,3]).plot.rows.map(row=>row[0]),['保存中','通信中','処理中']);
 assert.match(trials.gap.run([2]).lines[0],/平文/);
 assert.match(trials.rules.run([0]).plot.rows[0][2],/第32条/);
 assert.match(trials.rules.run([0]).plot.rows[1][2],/第25条/);
 assert.match(trials.review.run([1]).lines[0],/廃止/);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='valley-record-protection';
 const visible=done=>valleyQuestGroups(done,true).find(group=>group.id==='private-counter').available.includes(id);
 assert.equal(visible(["valley-agreed-ledgers"]),false);
 assert.equal(visible(["valley-private-counter"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(valleyRecordProtectionTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
