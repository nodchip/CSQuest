import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {pairedMarksTwoTowers} from '../src/workshop-compare-the-paired-marks-from-two-towers.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=pairedMarksTwoTowers;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[2,0,1]);
 assert.deepEqual(trials.pairs.run([trials.pairs.answer].flat()).plot.rows.map(r=>r[2]),["同じ","異なる","同じ","異なる"]);
 assert.deepEqual(trials.bell.run([trials.bell.answer].flat()).plot.rows.map(r=>r[2]),["約0.707","約0.707","約0.707","約−0.707"]);
 assert.deepEqual(trials.alone.run([trials.alone.answer].flat()).plot.rows.map(r=>r[1]),["50%／50%","50%／50%","50%／50%"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-compare-the-paired-marks-from-two-towers';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='follow-the-workshops-quantum-experiments')?.available.includes(id)??false;
 assert.equal(visible(["workshop-read-the-pattern-behind-two-narrow-slits"]),false);
 assert.equal(visible(["workshop-turn-the-glass-to-measure-a-qubit"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(pairedMarksTwoTowers).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-compare-the-paired-marks-from-two-towers";
 const trials=[[[["run"],"同じ印が出る割合 100%"],[["view:diagonal","run"],"同じ印が出る割合 100%"],[["origin:minus","run"],"違う印が出る割合 100%"],[["view:straight","run"],"同じ印が出る割合 100%"],[["origin:swap","run"],"違う印が出る割合 100%"],[["view:diagonal","run"],"同じ印が出る割合 100%"],[["origin:swapMinus","run"],"違う印が出る割合 100%"],[["view:straight","run"],"違う印が出る割合 100%"]],[[["run"],"札だけの十六通りを比べた上限 75%"],[["bob:b","run"],"鐘が鳴る割合 100%"],[["alice:b","run"],"鐘が鳴る割合 0%"],[["bob:a","run"],"鐘が鳴る割合 100%"],[["mode:bell","run"],"四組を同じ頻度で選んだ平均 85.36%"],[["bob:b","run"],"違う印で鐘"],[["alice:a","run"],"鐘が鳴る割合 85.36%"],[["bob:a","run"],"鐘が鳴る割合 85.36%"]],[[["run"],"持ち寄って同じ印だった割合 100%"],[["left:tilted","run"],"持ち寄って同じ印だった割合 50%"],[["left:flip","run"],"持ち寄って同じ印だった割合 0%"]]];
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
