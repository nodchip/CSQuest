import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {howManyTilesMove} from '../src/workshop-measure-how-the-many-tiles-move.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=howManyTilesMove;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,2,1]);
 assert.deepEqual(trials.access.run([trials.access.answer].flat()).plot.rows.map(r=>r[2]),["各添字が一度ずつ足される","並びを変えても、各添字が一度ずつ足される","グループの人数だけを変える場合は並びを保つ"]);
 assert.deepEqual(trials.measure.run([trials.measure.answer].flat()).plot.rows.map(r=>r[2]),["91.7 W","86.5 W","102.7 W"]);
 assert.deepEqual(trials.graph.run([trials.graph.answer].flat()).plot.rows.map(r=>r[2]),["91.7 W","98.0 W","86.5 W","90.5 W","102.7 W","103.8 W"]);
 assert.deepEqual(trials.interpret.run([trials.interpret.answer].flat()).plot.rows.map(r=>r[1]),["このGPUでは、連続したアクセスの方が短いGPU時間","選んだ時刻の測り方では時間の代表値は同じ","観測はGPUボードの電力"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-measure-how-the-many-tiles-move';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='choose-the-workshops-machines-under-real-limits')?.available.includes(id)??false;
 assert.equal(visible(["workshop-compare-speed-with-energy-and-space"]),false);
 assert.equal(visible(["workshop-keep-the-right-result-after-a-guess"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(howManyTilesMove).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-measure-how-the-many-tiles-move";
 const trials=[[[["run"],"組ごとに開けた棚ののべ数 8"],[["size:large","run"],"組ごとに開けた棚ののべ数 4"],[["layout:skip","run"],"組ごとに開けた棚ののべ数 8"],[["size:small","run"],"組ごとに開けた棚ののべ数 16"]],[[["run"],"その間に使った平均の力 91.7目盛り"],[["which:second","run"],"その間に使った平均の力 98.0目盛り"],[["profile:rowLarge","run"],"その間に使った平均の力 90.5目盛り"],[["which:first","run"],"その間に使った平均の力 86.5目盛り"],[["profile:skipLarge","run"],"仕事の長さ 2.4330目盛り"],[["which:second","run"],"その間に使った平均の力 103.8目盛り"]],[[["run"],"その間に使った平均の力 91.7目盛り"],[["which:second","run"],"その間に使った平均の力 98.0目盛り"],[["profile:rowLarge","run"],"その間に使った平均の力 90.5目盛り"],[["profile:skipLarge","which:first","run"],"仕事の長さ 2.4330目盛り、その間に使った平均の力 102.7目盛り"]],[[["profile:rowLarge","run"],"読める平均の力 86.5、90.5目盛り"],[["profile:skipLarge","run"],"読める平均の力 102.7、103.8目盛り"],[["scope:all","run"],"台の外については記録がない"]]];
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
