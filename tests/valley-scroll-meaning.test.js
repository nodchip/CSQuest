import test from 'node:test';
import assert from 'node:assert/strict';
import {valleyScrollMeaningTrials} from '../src/valley-scroll-meaning.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {valleyQuestGroups} from '../src/valley-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=valleyScrollMeaningTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2,0,1]);
 assert.deepEqual(trials.pair.run([1]).plot.rows.map(r=>r.slice(2)),[[2,2],[1,1],[0,0],[0,0]]);
 assert.deepEqual(trials.scale.run([0]).plot.rows.map(r=>r[3]),[1,0,0,0]);
 assert.deepEqual(trials.context.run([2]).plot.rows,[['暖かい','33％','75％'],['水','33％','56％']]);
 assert.deepEqual(trials.contrast.run([0]).plot.rows,[['水','0.55','0.40'],['冷たい','0.40','0.22']]);
 assert.deepEqual(trials.lookup.run([1]).plot.rows.map(r=>r.slice(2)),[[1,'0.71'],[1,'1.00'],[1,'計算なし'],[1,'計算なし']]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='valley-scroll-meaning';
 const visible=done=>unlockedQuestGroups(valleyQuestGroups(done,true),questGroupPlans.valley,done).find(group=>group.id==='structured-scrolls')?.available.includes(id)??false;
 assert.equal(visible(["valley-paths-and-links"]),false);
 assert.equal(visible(["valley-procedure-calls"]),true);
 assert.equal(newEntrances[id].scenarios.length,5);
 Object.values(valleyScrollMeaningTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
