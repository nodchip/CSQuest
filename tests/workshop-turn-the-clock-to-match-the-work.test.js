import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {clockForTheWork} from '../src/workshop-turn-the-clock-to-match-the-work.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=clockForTheWork;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,2,1]);
 assert.deepEqual(trials.voltage.run([trials.voltage.answer].flat()).plot.rows.map(r=>r[3]),["1.00","2.88","5.88"]);
 assert.deepEqual(trials.wait.run([trials.wait.answer].flat()).plot.rows.map(r=>r[2]),["6.60","7.56","7.936","約9.373"]);
 assert.deepEqual(trials.switchCost.run([trials.switchCost.answer].flat()).plot.rows.map(r=>r[2]),["8.160","7.936","約9.973"]);
 assert.deepEqual(trials.watch.run([trials.watch.answer].flat()).plot.rows.map(r=>r[1]),["同じ仕事で設定と終了時刻を記録","仕事をしていない範囲も含めて測る","設定が切り替わる費用と遅れを含める","選べる動作点と実際の周波数を区別"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-turn-the-clock-to-match-the-work';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='choose-the-workshops-machines-under-real-limits')?.available.includes(id)??false;
 assert.equal(visible(["workshop-find-how-many-benches-to-open"]),false);
 assert.equal(visible(["workshop-choose-a-bench-for-each-kind-of-order"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(clockForTheWork).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-turn-the-clock-to-match-the-work";
 const trials=[[[["run"],"動かすのに使う力 1"],[["point:mid","run"],"動かすのに使う力 2.88"],[["point:high","run"],"動かすのに使う力 5.88"]],[[["run"],"四秒の期限 過ぎた"],[["calc:mid","run"],"使った力の合計 7.56"],[["wait:mid","run"],"使った力の合計 7.936"]],[[["run"],"四秒の期限 過ぎた"],[["calc:mid","run"],"使った力の合計 8.16"],[["wait:mid","run"],"使った力の合計 7.936"]],[[["run"],"工房の記録 期限と使った力をもう一度比べよう"],[["calc:mid","run"],"工房の記録 期限内で力がいちばん少ない"],[["change:costly","wait:mid","run"],"使った力の合計 7.936"]]];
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
