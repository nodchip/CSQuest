import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopIndependentIterationsTrials} from '../src/workshop-independent-iterations.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopIndependentIterationsTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,2,0]);
 assert.deepEqual(trials.reorder.run([2]).plot.rows.map(r=>r.slice(1)),[['4、10、2、6','4、10、2、6'],['1、3、8、9','1、3、5、1']]);
 assert.match(trials.compile.run([0]).plot.rows[1][1],/前の仕事の答えが次で必要なので、この形ではまとめて進めない/);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-independent-iterations';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='analysis-tools')?.available.includes(id)??false;
 assert.equal(visible(["workshop-two-inspections"]),false);
 assert.equal(visible(["workshop-intervening-calls"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(workshopIndependentIterationsTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-independent-iterations";
 const trials=[[[["run"],"前の仕事が書く札を読む いいえ"],[["bench:chain","run"],"前の仕事が書く札を読む はい"]],[[["run"],"荷札の数字 4、10、2、6"],[["first:three","second:two","run"],"順番どおりと同じ荷札 はい"],[["bench:chain","run"],"荷札の数字 1、3、5、1、順番どおりと同じ荷札 いいえ"],[["first:one","run"],"荷札の数字 1、3、8、9"]],[[["run"],"順番どおりと同じ荷札 はい"],[["bench:chain","run"],"まだ書いていない札を読んだ 作業3、作業2、荷札の数字 1、3、5、1、順番どおりと同じ荷札 いいえ"],[["plan:wait","run"],"順番どおりと同じ荷札 はい"]]];
 for(const [stage,comparisons] of trials.entries()){
  const actions=[];
  assert.equal(replayWorkshopExperiment(id,stage,actions).done,false);
  for(const [i,[trial,expected]] of comparisons.entries()){
   actions.push(...trial);
   const view=replayWorkshopExperiment(id,stage,actions);
   assert.ok(view.observations.at(-1).includes(expected),view.observations.at(-1));
   assert.equal(view.done,i===comparisons.length-1);
  }
 }
});
