import test from 'node:test';
import assert from 'node:assert/strict';
import {valleyStreamLedgerTrials} from '../src/valley-stream-ledger.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {valleyQuestGroups} from '../src/valley-quest-groups.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=valleyStreamLedgerTrials;
 assert.deepEqual(Object.values(trials).map(trial=>trial.answer),[0,1,[0,1],2,0]);
 assert.deepEqual(trials.clocks.run([1]).plot.rows,[['発生時刻',2,2,0],['処理時刻',1,2,1]]);
 const checked=trials.late.run([0,1]);
 assert.match(checked.lines[0],/2 件。銀の報告は別の控え/);
 assert.match(checked.lines[1],/3 件。銀の報告は集計/);
 assert.deepEqual(checked.plot.rows.filter(row=>row[0].endsWith('銀')),[['差 2・銀','2／12','7 → 7','別の控えへ'],['差 5・銀','2／12','4 → 4','集計に含めた']]);
 assert.deepEqual(trials.restart.run([2]).plot.rows.map(row=>row.at(-1)),['4 件','6 件','2 件']);
 assert.match(trials.output.run([0]).lines[0],/置き換えて/);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='valley-stream-ledger';
 const visible=done=>valleyQuestGroups(done,true).find(group=>group.id==='connected-ledgers').available.includes(id);
 assert.equal(visible(["valley-database-pipeline"]),false);
 assert.equal(visible(["valley-database-pipeline","valley-cloud-ledgers"]),true);
 assert.equal(newEntrances[id].scenarios.length,5);
 Object.values(valleyStreamLedgerTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
