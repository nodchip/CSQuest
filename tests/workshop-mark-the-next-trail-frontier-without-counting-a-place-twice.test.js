import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {parallelGraphFrontiers} from '../src/workshop-mark-the-next-trail-frontier-without-counting-a-place-twice.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=parallelGraphFrontiers;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,2]);
 assert.deepEqual(trials.frontier.run([trials.frontier.answer].flat()).plot.rows.map(r=>r[2]),["B、C","D、E","F"]);
 assert.deepEqual(trials.duplicates.run([trials.duplicates.answer].flat()).plot.rows.map(r=>r[2]),["A、B、C","A、B、C","A、B、Cは再登録しない"]);
 assert.deepEqual(trials.prune.run([trials.prune.answer].flat()).plot.rows.map(r=>r[1]),["もう一度探索対象にしない","まとめて次に調べる","移動の回数と所要時間を別に扱う"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-mark-the-next-trail-frontier-without-counting-a-place-twice';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='build-parallel-and-distributed-algorithms')?.available.includes(id)??false;
 assert.equal(visible(["workshop-check-the-matrix-totals-on-more-than-one-calculator"]),false);
 assert.equal(visible(["workshop-merge-sorted-piles-and-check-when-helpers-pay-off"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(parallelGraphFrontiers).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-mark-the-next-trail-frontier-without-counting-a-place-twice";
 const trials=[[[["entry","run"],"次の見回り先 橋、林"],[["bridge","forest","run"],"見回りから返った係 橋、林"]],[[["bridge","forest","run"],"届いた行き先 井戸、丘、井戸、入口"],[["combine","run"],"次の見回り先 井戸、丘"]],[[["advance","advance","advance","run"],"塔まで通る道 3本"],[["shortcut","compare","run"],"短い道順でかかる時間 9刻"]]];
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
