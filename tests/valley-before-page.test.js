import test from 'node:test';
import assert from 'node:assert/strict';
import {valleyBeforePageTrials} from '../src/valley-before-page.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {valleyQuestGroups} from '../src/valley-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=valleyBeforePageTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[2,0,1,2]);
 assert.deepEqual(trials.policy.run([2]).plot.rows.map(row=>row[2]),['この表の前提では両方不要','REDO','UNDO','UNDO と REDO']);
 assert.deepEqual(trials.recover.run([1]).plot.rows.map(row=>row[3]),['10 と 2','7 と 5','7 と 5']);
 assert.match(trials.writeAhead.run([0]).lines[0],/頁に変更を出す前に/);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='valley-before-page';
 const visible=done=>unlockedQuestGroups(valleyQuestGroups(done,true),questGroupPlans.valley,done).find(group=>group.id==='recovery-foundations')?.available.includes(id)??false;
 assert.equal(visible(["valley-further-normal-forms"]),false);
 assert.equal(visible(["valley-further-normal-forms","valley-equivalent-ledgers"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(valleyBeforePageTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
