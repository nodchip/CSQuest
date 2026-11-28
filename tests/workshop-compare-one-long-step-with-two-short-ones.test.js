import test from 'node:test';
import assert from 'node:assert/strict';
import {oneLongStepTwoShortOnes} from '../src/workshop-compare-one-long-step-with-two-short-ones.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=oneLongStepTwoShortOnes;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,2,1]);
 assert.deepEqual(trials.data.run([trials.data.answer].flat()).plot.rows.map(r=>r[3]),["作業レジスタに6","作業レジスタに9","今回は次の命令へ進む","結果の棚に9"]);
 assert.deepEqual(trials.versions.run([trials.versions.answer].flat()).plot.rows.map(r=>r[3]),["作業9、棚9","作業9、棚9","作業0、棚は初期値0"]);
 assert.deepEqual(trials.timing.run([trials.timing.answer].flat()).plot.rows.map(r=>r[3]),["30 ns","35 ns","20 ns"]);
 assert.deepEqual(trials.plan.run([trials.plan.answer].flat()).plot.rows.map(r=>r[2]),["最も時間のかかる経路に周期を決める","途中で置く値と制御の状態が必要","結果の転送や待つ条件、道具の競合"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-compare-one-long-step-with-two-short-ones';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='choose-the-path-that-runs-the-workshops-machine')?.available.includes(id)??false;
 assert.equal(visible(["workshop-give-every-cart-a-turn-at-the-crossing"]),false);
 assert.equal(visible(["workshop-let-the-carrier-move-the-crates"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(oneLongStepTwoShortOnes).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
