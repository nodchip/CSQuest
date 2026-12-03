import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {wayBackFromTwoCalls} from '../src/workshop-keep-the-way-back-from-two-calls.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=wayBackFromTwoCalls;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2,1]);
 assert.deepEqual(trials.link.run([trials.link.answer].flat()).plot.rows.map(r=>r[3]),["0x10","0x10","0x10のまま"]);
 assert.deepEqual(trials.frame.run([trials.frame.answer].flat()).plot.rows.map(r=>r[3]),["まだ保存しない","12(sp)、番地0xFCへ0x100を書き込む","番地0xFCに外側の戻り先0x100が残る","領域を戻す前に、12(sp)を読む"]);
 assert.deepEqual(trials.trace.run([trials.trace.answer].flat()).plot.rows.map(r=>r[2]),["6","9","10","10"]);
 assert.deepEqual(trials.agreement.run([trials.agreement.answer].flat()).plot.rows.map(r=>r[2]),["呼び出す側と呼ばれる側で同じ約束を使う","再度呼ぶと書き換わるので必要なら保存する","この例の規約では16バイト境界を保ち、使った分を戻す"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-keep-the-way-back-from-two-calls';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='see-how-the-workshop-runs-its-instructions')?.available.includes(id)??false;
 assert.equal(visible(["workshop-use-the-right-starting-point-for-an-address"]),false);
 assert.equal(visible(["workshop-build-a-loop-for-tiles-and-letters"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(wayBackFromTwoCalls).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-keep-the-way-back-from-two-calls";
 const trials=[[[["run"],"帰り札の棚 16番"],[["tag:there","run"],"帰り札の棚 28番"]],[[["call","inside","finish","run"],"いまいる棚 16番"],[["reset","take","keep","call","inside","restore","tidy","finish","run"],"帰り札 256番、仕事で出た数 10"]],[[["method:skip","run"],"途中の16番へ戻った"],[["method:save","run"],"仕事を頼んだ棚に戻ったか 戻った"]],[[["arrangement:other","run"],"決めた皿から読んだ数 9"],[["arrangement:undo","run"],"決めた皿から読んだ数 6"],[["arrangement:shared","run"],"答えが返った"]]];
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
