import test from 'node:test';
import assert from 'node:assert/strict';
import {valleyCloudLedgersTrials} from '../src/valley-cloud-ledgers.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {valleyQuestGroups} from '../src/valley-quest-groups.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=valleyCloudLedgersTrials;
 assert.deepEqual(Object.values(trials).map(trial=>trial.answer),[2,[1,2],0,2,1]);
 assert.deepEqual(trials.read.run([1,2]).plot.rows,[[2,'合計未取得'],[3,'6束']]);
 assert.deepEqual(trials.read.run([0]).plot.rows,[[1,'6束']]);
 assert.equal(trials.read.run([2,1]).ok,true);
 assert.equal(trials.read.run([0,1,2]).ok,false);
 assert.match(trials.standby.run([0]).lines[0],/再接続/);
 assert.match(trials.restore.run([0]).lines[0],/削除も伝わり得ます/);
 assert.match(trials.restore.run([2]).lines[0],/失い得ます/);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='valley-cloud-ledgers';
 const visible=done=>valleyQuestGroups(done,true).find(group=>group.id==='connected-ledgers').available.includes(id);
 assert.equal(visible(["valley-database-pipeline"]),false);
 assert.equal(visible(["valley-database-pipeline","valley-ledger-benefits"]),true);
 assert.equal(newEntrances[id].scenarios.length,5);
 Object.values(valleyCloudLedgersTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
