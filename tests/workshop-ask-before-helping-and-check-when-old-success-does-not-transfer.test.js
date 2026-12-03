import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {WorkshopAssistiveTrust} from '../src/workshop-ask-before-helping-and-check-when-old-success-does-not-transfer.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=WorkshopAssistiveTrust;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0,2]);
 assert.deepEqual(trials.assist.run([trials.assist.answer].flat()).plot.rows.map(r=>r[2]),["図で案内する","案内を止める","改めてたずねる"]);
 assert.deepEqual(trials.infer.run([trials.infer.answer].flat()).plot.rows.map(r=>r[2]),["4/5","4/13"]);
 assert.deepEqual(trials.trust.run([trials.trust.answer].flat()).plot.rows.map(r=>r[2]),["少数なので条件を記録","答え合わせしたい条件"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-ask-before-helping-and-check-when-old-success-does-not-transfer';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-ai-robotics')?.available.includes(id)??false;
 assert.equal(visible(["workshop-share-which-branch-was-seen-before-two-robots-cross"]),false);
 assert.equal(visible(["workshop-carry-with-a-person-using-space-and-clear-signals"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(WorkshopAssistiveTrust).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-ask-before-helping-and-check-when-old-success-does-not-transfer";
 const trials=[[[["run"],"本人の希望に合わせたか 合わせた"],[["where:stop","run"],"本人の返事をもう一度聞く"],[["action:rest","run"],"表示を止めた"],[["where:again","action:ask","run"],"希望を聞いた"]],[[["run"],"赤い棚へ向かう見込み 80%"],[["prior:little","run"],"赤い棚へ向かう見込み 30.77%"]],[[["run"],"人形が正しく読んだ数 4"],[["paper:wet","run"],"確認せず渡すと誤ったままの数 2"],[["care:all","run"],"人が確認した数 3"]]];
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
