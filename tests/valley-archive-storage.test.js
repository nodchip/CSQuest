import test from 'node:test';
import assert from 'node:assert/strict';
import {valleyArchiveStorageTrials} from '../src/valley-archive-storage.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {valleyQuestGroups} from '../src/valley-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=valleyArchiveStorageTrials;
 assert.deepEqual(Object.values(trials).map(trial=>trial.answer),[0,[0,1],2,1]);
 assert.equal(trials.prefix.run([1,0]).ok,true);
 assert.equal(trials.prefix.run([0]).ok,false);
 assert.deepEqual(trials.prefix.run([0,1]).plot.rows,[['north/','north/map.png、north/report.txt'],['north','north/map.png、north/report.txt、northwest/map.png']]);
 assert.match(trials.keys.run([2]).lines[0],/一枚を選ぶ時は鍵全体で識別/);
 assert.deepEqual(trials.lake.run([1]).plot.rows.map(row=>row[0]),['元の記録','加工した記録','目録']);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='valley-archive-storage';
 const visible=done=>unlockedQuestGroups(valleyQuestGroups(done,true),questGroupPlans.valley,done).find(group=>group.id==='storage-patterns')?.available.includes(id)??false;
 assert.equal(visible([]),false);
 assert.equal(visible(["valley-analysis-pilot"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(valleyArchiveStorageTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
