import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopPossiblePathConditionsTrials} from '../src/workshop-possible-path-conditions.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopPossiblePathConditionsTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2,1]);
 assert.deepEqual(trials.solve.run([trials.solve.answer].flat()).plot.rows.map(r=>r[2]),["UNSAT（不成立）","SAT（成立）","UNSAT（不成立）"]);
 assert.deepEqual(trials.solve.run([trials.solve.answer].flat()).plot.rows.map(r=>r[3]),["なし","2","なし"]);
 assert.deepEqual(trials.replay.run([trials.replay.answer].flat()).plot.rows.map(r=>r[2]),["4","0","5"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-possible-path-conditions';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='formal-rules')?.available.includes(id)??false;
 assert.equal(visible(["workshop-four-views-of-rules"]),false);
 assert.equal(visible(["workshop-preserved-receipts"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopPossiblePathConditionsTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-possible-path-conditions";
 const trials=[[[["run"],"通れる数 3、4、5、6、7、8"],[["path:low","run"],"通れる数 0、1、2"]],[[["run"],"当てはまる数 なし"],[["path:low","result:four","run"],"当てはまる数 2"],[["result:big","run"],"当てはまる数 なし"]],[[["run"],"帰りの荷 4"],[["input:three","run"],"帰りの荷 0"],[["input:eight","run"],"帰りの荷 5"]],[[["run"],"結論 まだ判断できない"],[["limit:all","run"],"結論 最初の数2で決まりに合う"],[["result:big","run"],"結論 この範囲には当てはまる数がない"]]];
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
