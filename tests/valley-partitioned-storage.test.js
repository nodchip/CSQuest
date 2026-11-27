import test from 'node:test';
import assert from 'node:assert/strict';
import {valleyPartitionedStorageTrials} from '../src/valley-partitioned-storage.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {valleyQuestGroups} from '../src/valley-quest-groups.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=valleyPartitionedStorageTrials;
 assert.deepEqual(Object.values(trials).map(trial=>trial.answer),[0,[0,1],2,1]);
 assert.deepEqual(trials.placement.run([0]).plot.rows,[['奇数・偶数',5,5],['範囲',8,2]]);
 assert.deepEqual(trials.reads.run([0,1]).plot.rows,[['分館ですぐ応答',4,3],['更新を確認するまで待つ','保留',3]]);
 assert.equal(trials.reads.run([1,0]).ok,true);
 assert.match(trials.quorum.run([2]).plot.rows[0][3],/そろわない/);
 assert.match(trials.law.run([1]).lines[0],/CAP定理/);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='valley-partitioned-storage';
 const visible=done=>valleyQuestGroups(done,true).find(group=>group.id==='storage-patterns')?.available.includes(id)??false;
 assert.equal(visible(["valley-analysis-pilot"]),false);
 assert.equal(visible(["valley-archive-storage"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(valleyPartitionedStorageTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
