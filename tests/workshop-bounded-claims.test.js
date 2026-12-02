import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopBoundedClaimsTrials} from '../src/workshop-bounded-claims.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopBoundedClaimsTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2,1]);
 assert.deepEqual(trials.limit.run([1]).plot.rows.map(r=>r[2]),['届く','届かない']);
 assert.deepEqual(trials.precision.run([0]).plot.rows.map(r=>r.slice(1)),[['除く','除く','分かる'],['含む','含む','分かる'],['含む','含む','判断できない']]);
 assert.deepEqual(trials.rounds.run([2]).plot.rows.slice(-2).map(r=>r.slice(1)),[['[0, 3]','[0, 上限なし]'],['[0, 4]','[0, 上限なし]']]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-bounded-claims';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='analysis-tools')?.available.includes(id)??false;
 assert.equal(visible(["workshop-branching-machine","workshop-compiler-checks"]),false);
 assert.equal(visible(["workshop-joined-definitions"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopBoundedClaimsTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-bounded-claims";
 const trials=[[[["run"],"合図の札 まだ届かない"],[["budget:four","run"],"合図の札 届いた"],[["task:repeat","run"],"合図の札 まだ届かない"]],[[["run"],"玉4粒は範囲に入る いいえ"],[["claim:widened","run"],"玉4粒は範囲に入る はい"],[["claim:all","run"],"数字−1も範囲に入る はい"]],[[["run"],"次の上限 4"],[["mode:widen","run"],"次も同じ範囲 はい"]],[[["run"],"増やし続けても範囲に入る いいえ"],[["claim:widened","run"],"玉の数が0以上と分かる はい"],[["claim:all","run"],"玉の数が0以上と分かる この範囲からは言えない"]]];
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
