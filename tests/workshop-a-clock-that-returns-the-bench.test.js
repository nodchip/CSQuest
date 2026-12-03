import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopAClockThatReturnsTheBenchTrials} from '../src/workshop-a-clock-that-returns-the-bench.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopAClockThatReturnsTheBenchTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,2,0,1]);
 assert.deepEqual(trials.batch.run([trials.batch.answer].flat()).plot.rows.map(r=>r[0]),["一件ずつ処理","バッチ処理","一台にいくつもの仕事を載せる"]);
 assert.deepEqual(trials.clock.run([trials.clock.answer].flat()).plot.rows.map(r=>r[0]),["複数の仕事と記憶保護","保護されたタイマー","スケジューラ"]);
 assert.deepEqual(trials.history.run([trials.history.answer].flat()).plot.rows.map(r=>r[0]),["System/360","System/360 Model 67","VM/370"]);
 assert.deepEqual(trials.modern.run([trials.modern.answer].flat()).plot.rows.map(r=>r[0]),["複数のCPUコア","CPUの仮想化支援","IOMMU"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-a-clock-that-returns-the-bench';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='inside-the-operating-system')?.available.includes(id)??false;
 assert.equal(visible(["workshop-refer-to-a-shared-resource"]),false);
 assert.equal(visible(["workshop-ask-the-system-through-its-interface"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopAClockThatReturnsTheBenchTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-a-clock-that-returns-the-bench";
 const trials=[[[["run"],"台が空いた拍 2拍"],[["mode:batch","run"],"台が空いた拍 2拍"],[["mode:share","run"],"台が空いた拍 0拍"]],[[["advance","advance","advance","run"],"短い仕事 0手"],[["keeper","advance","advance","run"],"次は短い仕事"],[["advance","run"],"短い仕事 1手"]],[[["run"],"道具ごとの引き出し 共通の引き出し"],[["drawer:mapped","run"],"甲は奥の2番、乙は奥の5番"]],[[["run"],"終わった仕事 1件"],[["plan:two","run"],"終わった仕事 2件"],[["plan:follow","run"],"終わった仕事 1件"]]];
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
