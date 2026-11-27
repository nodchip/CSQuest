import test from 'node:test';
import assert from 'node:assert/strict';
import {valleyEquivalentLedgersTrials} from '../src/valley-equivalent-ledgers.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {valleyQuestGroups} from '../src/valley-quest-groups.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=valleyEquivalentLedgersTrials;
 assert.deepEqual(Object.values(trials).map(trial=>trial.answer),[0,1,2,0]);
 assert.deepEqual(trials.restore.run([0]).plot.rows,[['アオ','東','青'],['ビオ','東','青'],['ビオ','西','赤']]);
 const collisions=trials.collisions.run([1]).plot.rows;
 assert.deepEqual(collisions[0].slice(2),collisions[1].slice(2));
 assert.deepEqual(collisions.map(row=>row[1]),[4,2]);
 assert.deepEqual(trials.valid.run([2]).plot.rows.map(row=>[row[1],row[3]]),[[3,'両表が戻る'],[3,'倉庫の一部が戻らない'],[5,'一倉庫一色と合わない']]);
 assert.match(trials.meaning.run([0]).lines[0],/意味と情報/);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='valley-equivalent-ledgers';
 const visible=done=>valleyQuestGroups(done,true).find(group=>group.id==='normal-forms-review')?.available.includes(id)??false;
 assert.equal(visible(["valley-spatial-shelves"]),false);
 assert.equal(visible(["valley-further-normal-forms"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(valleyEquivalentLedgersTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
