import test from 'node:test';
import assert from 'node:assert/strict';
import {frontierPlatformLearningPlay} from '../src/workshop-combine-a-new-platform-affordance-with-accessible-cooperative-learning-rules.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=frontierPlatformLearningPlay;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["同じ場所の高さと水の予定を見つける手がかり","一人が地面の目印を置き、別の人が水の通る道を提案。役を交換できる","カメラを使わない人も同じ道と目標を選べる"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["遊びの中の一つの結果","新しい地形で、理由の手がかりを選び道を予想できる","使った入力と観察、理解しづらかった場面から変更"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-combine-a-new-platform-affordance-with-accessible-cooperative-learning-rules';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-spd-game')?.available.includes(id)??false;
 assert.equal(visible(["workshop-classify-game-genres-by-their-dominant-actions-and-player-goals"]),false);
 assert.equal(visible(["workshop-port-a-small-game-and-check-input-save-rendering-and-localization-on-each-platform"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(frontierPlatformLearningPlay).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('the player operates and compares results before continuing',()=>{
 const id="workshop-combine-a-new-platform-affordance-with-accessible-cooperative-learning-rules";
 const trials=[[[["overlay","mark","west","pour","run"],"予想どおり西へ流れた"],[["swap","cards","mark","west","pour","run"],"予想どおり西へ流れた"]],[[["race","west","pour","run"],"速さの点 1点、したこと 予想は西だったが、水は東へ流れた"],[["study","east","pour","run"],"予想どおり東へ流れた"]]];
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
