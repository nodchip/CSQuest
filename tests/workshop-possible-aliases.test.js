import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopPossibleAliasesTrials} from '../src/workshop-possible-aliases.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopPossibleAliasesTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2,1]);
 assert.deepEqual(trials.summary.run([1]).plot.rows.map(r=>r[1]),['A、B','A、B']);
 assert.deepEqual(trials.program.run([0]).plot.rows.at(-1).slice(2),['B','A']);
 assert.deepEqual(trials.pairs.run([2]).plot.rows.map(r=>r[3]),['別々','同じかもしれない','同じかもしれない']);
 assert.deepEqual(trials.reads.run([1]).plot.rows.map(r=>r.slice(1)),[['3','9','いいえ'],['3','3','はい']]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-possible-aliases';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='analysis-tools')?.available.includes(id)??false;
 assert.equal(visible(["workshop-joined-definitions"]),false);
 assert.equal(visible(["workshop-bounded-claims"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopPossibleAliasesTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-possible-aliases";
 const trials=[[[["run"],"表札が指す箱の候補 灯油の箱、知らせの箱"],[["order:follow","run"],"控え札が指す箱 灯油の箱"]],[[["oil","run"],"表札 灯油の箱、控え札 まだ書いていない"],[["copy","run"],"控え札 灯油の箱"],[["news","run"],"表札 知らせの箱、控え札 灯油の箱"]],[[["run"],"同じ箱の候補 なし"],[["pair:oil","run"],"同じ箱の候補 灯油の箱"],[["pair:news","run"],"同じ箱の候補 知らせの箱"]],[[["run"],"読み直した数 9、前の数で代用できる いいえ"],[["target:news","run"],"読み直した数 3、前の数で代用できる はい"]]];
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
