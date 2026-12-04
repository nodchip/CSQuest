import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {notebookExecutionAndState} from '../src/workshop-sort-a-notebook-cell-and-reproduce-its-result-after-restarting-the-kernel.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=notebookExecutionAndState;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["3、1、2を用意","1、2、3を別の結果として保持","元の一覧だけを変える。並べ直すセルはまだ実行していない"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["例えば Jupyter で Python の指示を引き受ける仕組み。R、Colab、Observable などでは動かす手順が異なる場合もある","最初に作る値、並べ直す条件と、実行する順を示す","状態を空にして、上から必要な処理を実行する"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-sort-a-notebook-cell-and-reproduce-its-result-after-restarting-the-kernel';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-spd-interactive')?.available.includes(id)??false;
 assert.equal(visible(["workshop-port-a-small-game-and-check-input-save-rendering-and-localization-on-each-platform"]),false);
 assert.equal(visible(["workshop-combine-a-new-platform-affordance-with-accessible-cooperative-learning-rules"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(notebookExecutionAndState).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-sort-a-notebook-cell-and-reproduce-its-result-after-restarting-the-kernel";
 const trials=[[[["prepare","sort","run"],"掲示に残る札 1・2・3"],[["append","run"],"机の札 3・1・2・0、掲示に残る札 1・2・3"],[["sort","run"],"掲示に残る札 0・1・2・3"]],[[["clear","run"],"掲示は昨日のまま残っている"],[["sort","run"],"机に札がないので並べ直せない"],[["prepare","append","sort","seal","run"],"零を足して並べる順を手引きに残した"]]];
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
