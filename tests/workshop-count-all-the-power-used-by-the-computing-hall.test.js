import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {countComputingHallPower} from '../src/workshop-count-all-the-power-used-by-the-computing-hall.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=countComputingHallPower;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,2,0]);
 assert.deepEqual(trials.profile.run([trials.profile.answer].flat()).plot.rows.map(r=>r[3]),["5.20 kWh","3.65 kWh","5.75 kWh"]);
 assert.deepEqual(trials.facility.run([trials.facility.answer].flat()).plot.rows.map(r=>r[3]),["6.76 kWh","5.84 kWh","9.20 kWh"]);
 assert.deepEqual(trials.decide.run([trials.decide.answer].flat()).plot.rows.map(r=>r[3]),["2.028 kg CO₂e","2.920 kg CO₂e","1.460 kg CO₂e"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-count-all-the-power-used-by-the-computing-hall';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='keep-the-workshops-machines-usable-over-time')?.available.includes(id)??false;
 assert.equal(visible(["workshop-mend-or-replace-the-guilds-machine"]),false);
 assert.equal(visible(["workshop-weigh-the-parts-the-guild-takes-back"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(countComputingHallPower).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-count-all-the-power-used-by-the-computing-hall";
 const trials=[[[["run"],"台、棚、知らせの道具が使った力 5.2"],[["plan:rest","run"],"台、棚、知らせの道具が使った力 3.65"],[["plan:idle","run"],"台、棚、知らせの道具が使った力 5.75"]],[[["run"],"工房全体の力 6.76"],[["plan:rest","run"],"工房全体の力 5.84"],[["plan:idle","run"],"工房全体の力 9.2"]],[[["run"],"一日に出る煙の目安 2.028"],[["plan:rest","source:smoke","run"],"一日に出る煙の目安 2.92"],[["source:wind","run"],"一日に出る煙の目安 1.46"]]];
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
