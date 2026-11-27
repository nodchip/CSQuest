import test from 'node:test';
import assert from 'node:assert/strict';
import {valleyAgreedLedgersTrials} from '../src/valley-agreed-ledgers.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {valleyQuestGroups} from '../src/valley-quest-groups.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=valleyAgreedLedgersTrials;
 assert.deepEqual(trials.wait.run([1]).plot.rows.map(row=>row.slice(1)),[
  ['準備済み','準備済み','未決定'],['準備済み','準備済み','未決定'],['準備済み','準備済み','確定'],['確定済み','準備済み','確定'],['確定済み','確定済み','確定'],
 ]);
 assert.deepEqual(trials.reject.run([0]).plot.rows.at(-1).slice(1),['取消済み','取消済み','取消']);
 const result=trials.arrive.run([1,0,2,3,4]);
 assert.equal(result.ok,true);
 assert.equal(trials.arrive.run([1,0,3,2,4]).ok,false);
 assert.deepEqual(result.plot.rows.map(row=>row.slice(1)),[[3,4],[3,4],[3,4],[3,4],[3,3],[3,3]]);
 assert.deepEqual(trials.overlap.run([2]).plot.rows.map(row=>row.at(-1)),[4,3,3]);
 assert.match(trials.limits.run([1]).lines[0],/競合解決/);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='valley-agreed-ledgers';
 const visible=done=>valleyQuestGroups(done,true).find(group=>group.id==='remote-queries').available.includes(id);
 assert.equal(visible(["valley-stream-ledger"]),false);
 assert.equal(visible(["valley-remote-queries"]),true);
 assert.equal(newEntrances[id].scenarios.length,5);
 Object.values(valleyAgreedLedgersTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
