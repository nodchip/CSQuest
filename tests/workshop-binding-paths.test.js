import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopBindingPathsTrials} from '../src/workshop-binding-paths.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopBindingPathsTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,2,[3,2,0]]);
 assert.deepEqual(trials.visibility.run([0]).plot.rows.map(r=>r[2]),['10','1']);
 assert.deepEqual(trials.storage.run([1]).plot.rows.map(r=>r.slice(0,3)),[['1','1','1'],['2','1','2']]);
 assert.deepEqual(trials.update.run([2]).plot.rows.map(r=>r.slice(1)),[['4','10','100'],['3','11','100'],['3','10','101']]);
 assert.equal(trials.analysis.run([2,3,0]).ok,false);
 assert.deepEqual(trials.analysis.run([3,2,0]).plot.rows.map(r=>r[1]),['この地点には宣言がない','行1','行4','行1','行6']);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-binding-paths';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='programs-as-data')?.available.includes(id)??false;
 assert.equal(visible(["workshop-program-tools"]),false);
 assert.equal(visible(["workshop-name-boxes"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopBindingPathsTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
