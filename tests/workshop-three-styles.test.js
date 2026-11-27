import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopThreeStylesTrials} from '../src/workshop-three-styles.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopThreeStylesTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,2,0]);
 assert.deepEqual(trials.study.run([0]).plot.rows.map(r=>[r[0],r[1],r[3]]),[
  ['2','受け取る ／ 3','受け取る ／ 3'],['4','断る ／ 3','断る ／ 3'],['1','受け取る ／ 4','受け取る ／ 4'],
 ]);
 assert.match(trials.study.run([0]).plot.rows[0][2],/元の値 1/);
 assert.deepEqual(trials.integration.run([0]).plot.rows.map(r=>r.slice(1)),[
  ['受け取る ／ 3','受け取る ／ 4'],['受け取る ／ 3','断る ／ 3'],
 ]);
 assert.match(trials.imperative.run([2]).plot.rows[1][2],/命令型の更新/);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-three-styles';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='functional-machines')?.available.includes(id)??false;
 assert.equal(visible(["workshop-shared-reductions"]),false);
 assert.equal(visible(["workshop-four-trays"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopThreeStylesTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
