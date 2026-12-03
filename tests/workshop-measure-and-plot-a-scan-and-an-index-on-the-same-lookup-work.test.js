import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {benchmarkScanAndIndexedLookup} from '../src/workshop-measure-and-plot-a-scan-and-an-index-on-the-same-lookup-work.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=benchmarkScanAndIndexedLookup;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["同じ8192件の札と2048件の問い合わせ","両方で1024件を見つける","調べる時間。ここでは索引を作る時間は別"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[2]),["同じ2048件の確認","同じ2048件の確認。索引は事前に作成","全８回と中央値を併記"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-measure-and-plot-a-scan-and-an-index-on-the-same-lookup-work';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-se-validation')?.available.includes(id)??false;
 assert.equal(visible(["workshop-measure-throughput-and-individual-latency-under-two-queue-orders"]),false);
 assert.equal(visible(["workshop-calculate-fixed-work-and-scaled-work-speedups-and-efficiencies"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(benchmarkScanAndIndexedLookup).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-measure-and-plot-a-scan-and-an-index-on-the-same-lookup-work";
 const trials=[[[["run"],"同じ番号の札が見つかった枚数 8枚"],[["method:index","run"],"棚または控えを見た回数 16回"],[["batch:large","run"],"同じ番号の札が見つかった枚数 16枚"],[["method:scan","run"],"渡した伝票 32枚"]],[[["run"],"場所の控えを作るために読む札 0"],[["setup:with","run"],"場所の控えを作るために読む札 128"],[["runs:eight","run"],"数えた仕事で控えを使う台が読んだ回数 256"]]];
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
