import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {learnOrdersForDesign} from '../src/workshop-learn-which-orders-suit-each-design.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=learnOrdersForDesign;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,2,1]);
 assert.deepEqual(trials.train.run([trials.train.answer].flat()).plot.rows.map(r=>r[2]),["転送を速くした時、時間が短くなった","演算台を増やした時、時間が短くなった","学習用の誤りは順に2、0、2"]);
 assert.deepEqual(trials.check.run([trials.check.answer].flat()).plot.rows.map(r=>r[2]),["転送待ち","転送待ち","計算待ち","計算待ち"]);
 assert.deepEqual(trials.pick.run([trials.pick.answer].flat()).plot.rows.map(r=>r[2]),["(48＋64)÷2＝56 mJ","(64＋96)÷2＝80 mJ","(96＋108)÷2＝102 mJ"]);
 assert.deepEqual(trials.verify.run([trials.verify.answer].flat()).plot.rows.map(r=>r[1]),["学習に使っていない注文と同じ出力を用意","予測10 ms、別の試行で実測相当13 ms","予測の差と時間・電力・エネルギーを記録し、設計を見直す"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-learn-which-orders-suit-each-design';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='divide-the-workshops-orders-among-different-machines')?.available.includes(id)??false;
 assert.equal(visible(["workshop-pass-a-signal-when-the-two-pulses-meet"]),false);
 assert.equal(visible(["workshop-fit-small-calculating-plates-together"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(learnOrdersForDesign).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-learn-which-orders-suit-each-design";
 const trials=[[[["run"],"違った件数 2"],[["bound:2","run"],"違った件数 0"],[["bound:4","run"],"違った件数 2"]],[[["run"],"違った件数 1"],[["bound:2","run"],"2.1は実際に「荷を運ぶ待ち」"],[["bound:4","run"],"違った件数 0"]],[[["run"],"締切 過ぎた"],[["due:15","run"],"締切 間に合った"],[["bench:y","due:12","run"],"見込む力 80"],[["bench:z","due:15","run"],"見込む時間 17"]],[[["run"],"新しい仕事でかかった刻 13"],[["due:15","run"],"締切 間に合った"]]];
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
