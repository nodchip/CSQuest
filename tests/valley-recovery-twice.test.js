import test from 'node:test';
import assert from 'node:assert/strict';
import {valleyRecoveryTwiceTrials} from '../src/valley-recovery-twice.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {valleyQuestGroups} from '../src/valley-quest-groups.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=valleyRecoveryTwiceTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,[1,0,2],1,2]);
 assert.deepEqual(trials.order.run([1,0,2]).plot.rows.map(row=>row[2]),['20／0','20／0','28／30','25／50']);
 assert.deepEqual(trials.repeat.run([2]).plot.rows.at(-1).slice(1,3),['12／10','20／60']);
 assert.match(trials.repeat.run([2]).plot.rows[1][3],/CLR 50 の次はLSN 20/);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='valley-recovery-twice';
 const visible=done=>valleyQuestGroups(done,true).find(group=>group.id==='recovery-foundations')?.available.includes(id)??false;
 assert.equal(visible(["valley-equivalent-ledgers"]),false);
 assert.equal(visible(["valley-before-page"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(valleyRecoveryTwiceTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
