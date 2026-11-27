import test from 'node:test';
import assert from 'node:assert/strict';
import {valleyDataAcquisitionTrials} from '../src/valley-data-acquisition.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {valleyQuestGroups} from '../src/valley-quest-groups.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=valleyDataAcquisitionTrials;
 assert.deepEqual(Object.values(trials).map(trial=>trial.answer),[2,0,1,2]);
 assert.deepEqual(trials.matches.run([1]).plot.rows.map(row=>row[3]),['同じ人としてまとめる','別の人として残す','根拠が足りず確認を待つ','根拠が足りず確認を待つ']);
 assert.match(trials.limits.run([2]).lines[0],/保管期限/);
 assert.match(trials.privacy.run([0]).lines[0],/閲覧の権限/);
 assert.match(trials.changes.run([2]).lines[0],/別の人とまとめる場合/);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='valley-data-acquisition';
 const visible=done=>valleyQuestGroups(done,true).find(group=>group.id==='analysis-methods')?.available.includes(id)??false;
 assert.equal(visible(["valley-harvest-exploration"]),false);
 assert.equal(visible(["valley-analysis-methods"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(valleyDataAcquisitionTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
