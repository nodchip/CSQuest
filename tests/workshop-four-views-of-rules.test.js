import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopFourViewsOfRulesTrials} from '../src/workshop-four-views-of-rules.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopFourViewsOfRulesTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2,1]);
 assert.deepEqual(trials.operational.run([trials.operational.answer].flat()).plot.rows.map(r=>r[2]),["2","0","2","0"]);
 assert.deepEqual(trials.denotational.run([trials.denotational.answer].flat()).plot.rows.map(r=>r[1]),["2","0","2","0"]);
 assert.deepEqual(trials.axiomatic.run([trials.axiomatic.answer].flat()).plot.rows.map(r=>r[2]),["いいえ","はい","いいえ","はい"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-four-views-of-rules';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='formal-rules')?.available.includes(id)??false;
 assert.equal(visible(["workshop-system-library-links"]),false);
 assert.equal(visible(["workshop-rules-and-storage"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopFourViewsOfRulesTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-four-views-of-rules";
 const trials=[[[["advance","run"],"通った印 1 → 2"],[["advance","run"],"通った印 1 → 2 → 0"]],[[["run"],"最後の印 2"],[["start:one","run"],"最後の印 0"],[["start:two","run"],"最後の印 2"],[["start:three","run"],"最後の印 0"]],[[["run"],"最後が0になる出発点 1、3"],[["goal:two","run"],"最後が2になる出発点 0、2"]],[[["run"],"二倍する仕掛けに渡せる はい"],[["card:note","run"],"二倍する仕掛けに渡せる いいえ"]]];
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
