import test from 'node:test';
import assert from 'node:assert/strict';
import {runGameUsabilityReview} from '../src/workshop-find-and-retest-usability-problems-in-an-original-lantern-game.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=runGameUsabilityReview;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["変化した灯りと残りの手数が見えるか","自分で途中から戻れるか","再現する操作、困った人や用事、起きた問題を残す"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["結果を読み違えず次の操作を選べる","戻る操作を見つけ、どこから再開するか分かる","専門家が画面を見る評価と、人が遊んだ観察は役割が違う"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-find-and-retest-usability-problems-in-an-original-lantern-game';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-spd-sep-game')?.available.includes(id)??false;
 assert.equal(visible(["workshop-check-the-rights-and-provenance-of-original-game-stage-assets"]),false);
 assert.equal(visible(["workshop-compare-permission-and-distribution-obligations-for-game-art-and-libraries"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(runGameUsabilityReview).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('the player operates and compares results before continuing',()=>{
 const id="workshop-find-and-retest-usability-problems-in-an-original-lantern-game";
 const trials=[[[["light","run"],"音はしたが、札には何も出ない"],[["leave","run"],"入口へ戻る取っ手が見つからない"]],[[["exit","rebuild","status","light","leave","run"],"灯り 1つ・残り 2手、試した結果 入口へ戻る取っ手が見つからない"],[["exit","leave","run"],"灯りと手数を残したまま入口へ戻った"],[["resume","light","run"],"灯り 2つ・残り 1手"]]];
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
