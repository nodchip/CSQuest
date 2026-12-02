import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopInheritedToolsTrials} from '../src/workshop-inherited-tools.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopInheritedToolsTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[[0,2,3],0,2,1]);
 const {run:assemble}=trials.tree;
 assert.equal(assemble([0,3]).ok,false);
 assert.equal(trials.tree.run([0,1,2,3]).ok,false);
 assert.deepEqual(trials.tree.run([3,0,2]).plot.rows[3].slice(0,2),['Festival','Light、Record']);
 assert.deepEqual(trials.order.run([2]).plot.rows.map(r=>r[3]),['灯りを調整 → 記録する → 共通の点検','記録する → 灯りを調整 → 共通の点検']);
 assert.equal(trials.clash.run([1]).plot.rows[2][2],'TypeError');
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-inherited-tools';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='object-design')?.available.includes(id)??false;
 assert.equal(visible(["workshop-three-styles"]),false);
 assert.equal(visible(["workshop-three-styles","workshop-named-methods"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopInheritedToolsTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-inherited-tools";
 const trials=[[[["light","test","run"],"仕事なし"],[["record","festival","test","run"],"灯りを調整 → 点灯を記録 → 留め金を点検"]],[[["stop","run"],"灯りを調整"],[["pass","run"],"灯りを調整 → 留め金を点検"]],[[["festival","run"],"灯りを調整 → 点灯を記録"],[["mirror","run"],"点灯を記録 → 灯りを調整"]],[[["festival","run"],"留め金を点検"],[["joined","run"],"支度を始められない"]]];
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
