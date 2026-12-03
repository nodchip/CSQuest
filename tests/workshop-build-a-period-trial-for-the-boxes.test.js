import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {periodTrialForBoxes} from '../src/workshop-build-a-period-trial-for-the-boxes.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=periodTrialForBoxes;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2,1]);
 assert.deepEqual(trials.assemble.run([trials.assemble.answer].flat()).plot.rows.map(r=>r[2]),["0～511の振幅","間隔6の繰り返し","番号と分布","検査結果"]);
 assert.deepEqual(trials.samples.run([trials.samples.answer].flat()).plot.rows.map(r=>r[3]),["1は合わない","6は合う","3は合わない","2は合わない"]);
 assert.deepEqual(trials.classical.run([trials.classical.answer].flat()).plot.rows.map(r=>r[2]),["6を確認","前後の7・9を作る","7×3で21"]);
 assert.deepEqual(trials.retry.run([trials.retry.answer].flat()).plot.rows.map(r=>r[2]),["偶数なので続ける","奇数なので別の底を試す"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-build-a-period-trial-for-the-boxes';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='follow-the-workshops-quantum-experiments')?.available.includes(id)??false;
 assert.equal(visible(["workshop-send-two-phases-to-the-right-exit"]),false);
 assert.equal(visible(["workshop-find-the-rhythm-in-the-fourier-mirrors"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(periodTrialForBoxes).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-build-a-period-trial-for-the-boxes";
 const trials=[[[["run"],"選んだ鏡の出やすさ 0.2%"],[["mode:all","run"],"選んだ鏡の出やすさ 16.67%"],[["sample:85","run"],"選んだ鏡の出やすさ 11.4%"]],[[["run"],"使える間隔 別の記録を使う"],[["sample:85","run"],"近い分数 1/6、余り 1"],[["sample:171","run"],"近い分数 1/3、余り 8"],[["sample:256","run"],"近い分数 1/2、余り 4"]],[[["run"],"両方を同じ数で分ける組 7"],[["neighbor:8","run"],"両方を同じ数で分ける組 1"],[["neighbor:9","run"],"両方を同じ数で分ける組 3"]],[[["run"],"余りが1へ戻る最初の回 6"],[["base:4","run"],"余りが1へ戻る最初の回 3"]]];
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
