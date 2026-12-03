import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {instructionThroughTheBench} from '../src/workshop-follow-an-instruction-through-the-bench.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=instructionThroughTheBench;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2,1]);
 assert.deepEqual(trials.fetch.run([trials.fetch.answer].flat()).plot.rows.map(r=>r[3]),["0","0","3"]);
 assert.deepEqual(trials.branch.run([trials.branch.answer].flat()).plot.rows.map(r=>r[2]),["4","2"]);
 assert.deepEqual(trials.trace.run([trials.trace.answer].flat()).plot.rows.map(r=>r[2]),["0","5"]);
 assert.deepEqual(trials.compare.run([trials.compare.answer].flat()).plot.rows.map(r=>r[1]),["命令の位置と長さ","操作の種類、対象の場所","演算、次のPC、レジスタ・記憶への書込み"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-follow-an-instruction-through-the-bench';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='see-how-the-workshop-runs-its-instructions')?.available.includes(id)??false;
 assert.equal(visible(["workshop-pack-records-so-another-shop-can-read-them"]),false);
 assert.equal(visible(["workshop-connect-the-hearth-controller"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(instructionThroughTheBench).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-follow-an-instruction-through-the-bench";
 const trials=[[[["fetch","run"],"作業皿の数 0"],[["decode","run"],"札の仕事をする前"],[["execute","run"],"作業皿の数 3"]],[[["run"],"棚の目印 4番"],[["input:three","run"],"棚の目印 2番"]],[[["run"],"たどった棚 0 → 1 → 4、6番の棚の数 0"],[["input:three","run"],"たどった棚 0 → 1 → 2 → 3 → 4、6番の棚の数 5"]],[[["run"],"三枚が仕上がるまで 9刻"],[["bench:overlap","run"],"三枚が仕上がるまで 5刻"]]];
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
