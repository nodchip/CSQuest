import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {whenToReadLight} from '../src/workshop-decide-when-to-read-the-light.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=whenToReadLight;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,2]);
 assert.deepEqual(trials.norm.run([trials.norm.answer].flat()).plot.rows.map(r=>r[3]),["1","1","2"]);
 assert.deepEqual(trials.operation.run([trials.operation.answer].flat()).plot.rows.map(r=>r[2]),["もう一度Hで元に戻る","逆の位相を掛けられる","入力の違いは回復できない"]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[2]),["約99.0%／約1.0%","50%／50%","100%／0%"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-decide-when-to-read-the-light';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='follow-the-workshops-quantum-experiments')?.available.includes(id)??false;
 assert.equal(visible(["workshop-turn-the-glass-to-measure-a-qubit"]),false);
 assert.equal(visible(["workshop-compare-the-paired-marks-from-two-towers"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(whenToReadLight).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-decide-when-to-read-the-light";
 const trials=[[[["run"],"足した数 1"],[["sample:b","run"],"光の用意 使える"],[["sample:c","run"],"足した数 2"]],[[["run"],"もとに戻った"],[["input:one","run"],"もとに戻った"],[["operation:phase","run"],"もとに戻った"],[["operation:erase","run"],"二つとも同じになった"]],[[["run"],"出口0に出る割合 98.99%"],[["observation:peek","run"],"出口0に出る割合 50%"],[["observation:again","run"],"出口0に出る割合 100%"]]];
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
