import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopTypeRulesTrials} from '../src/workshop-type-rules.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopTypeRulesTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2,1,0]);
 assert.deepEqual(trials.nested.run([1]).plot.rows.map(r=>r[1]),['数型','灯り型','数型','型が付かない','数型','型が付かない']);
 assert.deepEqual(trials.functions.run([1]).plot.rows.map(r=>r[2]),['結果は真偽','渡すものの種類が合わない','具体化すると数 → 数','具体化すると真偽 → 真偽']);
 assert.equal(trials.recursive.run([0]).plot.rows[3][3],'残りは列である必要がある');
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-type-rules';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='type-reasoning')?.available.includes(id)??false;
 assert.equal(visible(["workshop-matching-tools"]),false);
 assert.equal(visible(["workshop-matching-tools","workshop-types-in-use"]),true);
 assert.equal(newEntrances[id].scenarios.length,5);
 Object.values(workshopTypeRulesTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-type-rules";
 const trials=[[[["run"],"受付の台の返事 数"],[["case:mixed","run"],"読めない箇所"],[["case:addition","run"],"読めない箇所"]],[[["run"],"読めた札 2"],[["place:right","run"],"読めた札 点灯"],[["order:lights","run"],"札の種類 数"]],[[["run"],"返した札 2"],[["box:light","run"],"この札を扱う手順がない"],[["plans:two","run"],"返した札 1"]],[[["run"],"返事の種類 灯の状態"],[["input:light","run"],"種類が違うので返す"],[["device:echoNumber","input:number","run"],"返事の種類 数"],[["device:echoLight","input:light","run"],"返事の種類 灯の状態"]],[[["run"],"数の札が0枚"],[["bundle:pair","run"],"数の札が2枚"],[["bundle:wrong","run"],"ここまでの印が要る"]]];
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
