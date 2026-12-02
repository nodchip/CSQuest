import test from 'node:test';
import assert from 'node:assert/strict';
import {embeddedGpuOffload} from '../src/workshop-choose-when-offloading-many-independent-operations-to-a-gpu-is-worth-the-copy.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=embeddedGpuOffload;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[2]),["合計2.0ms","渡す1.2ms＋計算0.4ms＋受取0.8ms","転送・待ちが必要"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["決めたデータの構造、使う領域、種類を登録","どのデータの組に同じ処理を行うか、必要な依存を指定","実行が終わり、読み出せると確認する"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-choose-when-offloading-many-independent-operations-to-a-gpu-is-worth-the-copy';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-spd-embedded')?.available.includes(id)??false;
 assert.equal(visible(["workshop-distinguish-embedded-tasks-by-purpose-resource-budget-and-deadline"]),false);
 assert.equal(visible(["workshop-fit-two-sampling-buffers-and-stack-headroom-into-a-small-controller"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(embeddedGpuOffload).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('the player operates and compares results before continuing',()=>{
 const id="workshop-choose-when-offloading-many-independent-operations-to-a-gpu-is-worth-the-copy";
 const trials=[[[["few","run"],"早く手元に戻るのは ひとりで染める台"],[["many","run"],"並んだ台へ渡して戻るまで 2.4拍"]],[[["send","run"],"受け取り皿がないので札を預けられない"],[["tray","send","read","run"],"皿に染めた札はまだない"],[["wait","read","run"],"皿に染めた札がある"]]];
 for(const [stage,comparisons] of trials.entries()){
  const actions=[];
  assert.equal(replayWorkshopExperiment(id,stage,actions).done,false);
  for(const [i,[trial,expected]] of comparisons.entries()){
   actions.push(...trial);
   const view=replayWorkshopExperiment(id,stage,actions);
   assert.ok(view.observations.at(-1).includes(expected));
   assert.equal(view.done,i===comparisons.length-1);
  }
 }
});
