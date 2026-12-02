import test from 'node:test';
import assert from 'node:assert/strict';
import {embeddedMemoryLocations} from '../src/workshop-distinguish-variable-lifetime-and-protect-shared-measurement-memory.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=embeddedMemoryLocations;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["レジスターやスタック。処理から戻ると必要ない","静的な領域など、必要な期間がある場所","機器の決めた場所と、普通の変数と異なる読み書きの規則"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["書く間は書く側が持ち、準備が済んでから渡す","渡した完全な記録だけ読む","必要に応じ原子操作や排他、メモリの見える順序を確認"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-distinguish-variable-lifetime-and-protect-shared-measurement-memory';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-spd-embedded')?.available.includes(id)??false;
 assert.equal(visible(["workshop-schedule-two-periodic-jobs-and-interpret-deadline-misses-and-jitter"]),false);
 assert.equal(visible(["workshop-reserve-real-time-resources-and-limit-blocking-from-a-shared-record"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(embeddedMemoryLocations).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('the player operates and compares results before continuing',()=>{
 const id="workshop-distinguish-variable-lifetime-and-protect-shared-measurement-memory";
 const trials=[[[["first","finish","run"],"机のくぼみ 空き"],[["second","run"],"次の目盛りの補正 2"],[["read","run"],"明かり窓 26"]],[[["early","write","read","run"],"灯り番が確かめたこと 24・13"],[["guard","read","run"],"書き終わるまで待つ"],[["write","read","run"],"灯り番が確かめたこと 24・16"]]];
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
