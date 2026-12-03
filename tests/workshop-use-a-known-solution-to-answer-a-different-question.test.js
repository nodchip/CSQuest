import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {problemReductionAndRecovery} from '../src/workshop-use-a-known-solution-to-answer-a-different-question.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=problemReductionAndRecovery;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,2]);
 assert.deepEqual(trials.lcm.run([trials.lcm.answer].flat()).plot.rows.map(r=>r[1]),["6","12÷6×18","36"]);
 assert.deepEqual(trials.graph.run([trials.graph.answer].flat()).plot.rows.map(r=>r[1]),["各辺の端の少なくとも片方が選ばれる","二つを直接結ぶ辺がない","選んだ側と残った側を入れ替える"]);
 assert.deepEqual(trials.recover.run([trials.recover.answer].flat()).plot.rows.map(r=>r[1]),["対応する別の問いへ送る","元の問いに必要な情報を返す","元の条件に対応し、否定も区別できる"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-use-a-known-solution-to-answer-a-different-question';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='choose-a-strategy-that-fits-the-problem')?.available.includes(id)??false;
 assert.equal(visible(["workshop-check-whether-the-first-best-choice-stays-best"]),false);
 assert.equal(visible(["workshop-rearrange-the-list-before-looking-for-matches"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(problemReductionAndRecovery).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-use-a-known-solution-to-answer-a-different-question";
 const trials=[[[["run"],"両方が鳴る最初の刻 36"],[["pair:b","run"],"両方が鳴る最初の刻 24"]],[[["run"],"見張れなかった道 なし"],[["trial:b","run"],"見張れなかった道 なし"],[["trial:c","run"],"見張れなかった道 BとC"],[["trial:d","run"],"目印がないところ B、D"]],[[["run"],"元の三本の道 すべて見張れた"],[["mark:bc","run"],"見張れない道がある"],[["mark:bd","run"],"元の三本の道 すべて見張れた"]]];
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
