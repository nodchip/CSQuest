import test from 'node:test';
import assert from 'node:assert/strict';
import {valleyHarvestReportsTrials} from '../src/valley-harvest-reports.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {valleyQuestGroups} from '../src/valley-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=valleyHarvestReportsTrials;
 assert.deepEqual(Object.values(trials).map(trial=>trial.answer),[1,[0,1,2],2,0]);
 assert.deepEqual(trials.rebuild.run([1]).plot.rows.map(row=>[row[1],row[3]]),[['東の畑・版１・西の畑・版１','15かご'],['東の畑・版１・西の畑・版２','12かご']]);
 for(let mask=0;mask<16;mask++){
  const selected=Array.from({length:4},(_,index)=>index).filter(index=>mask&(1<<index));
  assert.equal(trials.fields.run(selected).ok,mask===7);
 }
 assert.match(trials.quality.run([2]).lines[0],/別の控え/);
 assert.match(trials.controls.run([0]).lines[0],/集約した情報/);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='valley-harvest-reports';
 const visible=done=>unlockedQuestGroups(valleyQuestGroups(done,true),questGroupPlans.valley,done).find(group=>group.id==='harvest-reports')?.available.includes(id)??false;
 assert.equal(visible(["valley-custody-agreement"]),false);
 assert.equal(visible(["valley-custody-agreement","valley-collection-effects"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(valleyHarvestReportsTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
