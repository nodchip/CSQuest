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
