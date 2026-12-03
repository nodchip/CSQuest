import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopCrossTargetsTrials} from '../src/workshop-cross-targets.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopCrossTargetsTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2,1]);
 assert.deepEqual(trials.target.run([1]).plot.rows.map(r=>r[1]),['COFF x86-64','ELF64 AArch64']);
 assert.equal(trials.sources.run([2]).plot.rows[1][2],'def pump(x): ／ return (x * 2) & 0xffffffff');
 assert.deepEqual(trials.overflow.run([1]).plot.rows.at(-1),['4294967295','4294967291','21474836475']);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-cross-targets';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='machine-workshop')?.available.includes(id)??false;
 assert.equal(visible(["workshop-machine-runes"]),false);
 assert.equal(visible(["workshop-execution-plans"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopCrossTargetsTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-cross-targets";
 const trials=[[[["run"],"向こうの作業台に取り付けられた"],[["request:port","run"],"取付口の決まりが違う"],[["designed:port","run"],"向こうの作業台に取り付けられた"]],[[["run"],"頼んだ使い方で作業を始められた"],[["needs:change","run"],"書き直せる巻物がない"],[["output:scroll","run"],"頼んだ使い方で作業を始められた"]],[[["run"],"相手の台が読めなかった"],[["copy:terms","run"],"数の3を受け取った結果 15"],[["job:pump","run"],"数の3を受け取った結果 6"],[["copy:single","run"],"元と同じ仕事か 元と違う"]],[[["run"],"作業台から返った数 15"],[["input:large","run"],"作業台から返った数 21474836475"],[["form:bounded","run"],"作業台から返った数 4294967291"]]];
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
