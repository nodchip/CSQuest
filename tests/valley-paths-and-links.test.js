import test from 'node:test';
import assert from 'node:assert/strict';
import {valleyPathsAndLinksTrials} from '../src/valley-paths-and-links.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {valleyQuestGroups} from '../src/valley-quest-groups.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=valleyPathsAndLinksTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,2,0,1]);
 assert.deepEqual(trials.branch.run([1]).plot.rows.map(row=>row.slice(1)),[['月草、星草',2],['月草、月草',2],['月草、星草、月草',3]]);
 assert.deepEqual(trials.shared.run([0]).plot.rows.map(row=>row[3]),['北の森','該当する行なし']);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='valley-paths-and-links';
 const visible=done=>valleyQuestGroups(done,true).find(group=>group.id==='query-languages')?.available.includes(id)??false;
 assert.equal(visible(["valley-transaction-stamps"]),false);
 assert.equal(visible(["valley-example-ledger"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(valleyPathsAndLinksTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
