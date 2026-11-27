import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopFlowRoundsTrials} from '../src/workshop-flow-rounds.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopFlowRoundsTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2,1]);
 assert.deepEqual(trials.reach.run([1]).plot.rows[1].slice(1),['初期化の定義、繰返しの定義','初期化の定義、繰返しの定義']);
 assert.deepEqual(trials.life.run([0]).plot.rows[0],['初期化','n','n、x']);
 assert.deepEqual(trials.life.run([0]).plot.rows.at(-1),['終了','x','空']);
 assert.equal(trials.rounds.run([2]).plot.rows[0][1],'初期化の定義');
 assert.equal(trials.rounds.run([2]).plot.rows.at(-1)[1],'初期化の定義、繰返しの定義');
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-flow-rounds';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='analysis-tools')?.available.includes(id)??false;
 assert.equal(visible(["workshop-bounded-claims"]),false);
 assert.equal(visible(["workshop-possible-aliases"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopFlowRoundsTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
