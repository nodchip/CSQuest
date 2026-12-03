import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {rightResultAfterGuess} from '../src/workshop-keep-the-right-result-after-a-guess.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=rightResultAfterGuess;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[2,0,1,2]);
 assert.deepEqual(trials.predict.run([trials.predict.answer].flat()).plot.rows.map(r=>r[3]),["分岐する","分岐する","分岐しない","分岐しない","分岐しない","分岐しない"]);
 assert.deepEqual(trials.speculate.run([trials.speculate.answer].flat()).plot.rows.map(r=>r[3]),["0のまま","0のまま","0のまま","2"]);
 assert.deepEqual(trials.tags.run([trials.tags.answer].flat()).plot.rows.map(r=>r[3]),["T1の値6","T2の値7","T3の値9"]);
 assert.deepEqual(trials.commit.run([trials.commit.answer].flat()).plot.rows.map(r=>r[2]),["I2はT1を待つ。I3は先に実行できる","R2は7、最終のR1は9","外れた経路の結果を反映しない"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-keep-the-right-result-after-a-guess';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='choose-the-workshops-machines-under-real-limits')?.available.includes(id)??false;
 assert.equal(visible(["workshop-count-the-clocks-that-each-order-needs"]),false);
 assert.equal(visible(["workshop-compare-speed-with-energy-and-space"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(rightResultAfterGuess).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-keep-the-right-result-after-a-guess";
 const trials=[[[["right","run"],"当たった回数 1"],[["right","right","right","run"],"いまの目盛り 弱く左を選ぶ"],[["left","left","run"],"当たった回数 4"]],[[["guess","write","read","run"],"実際の道 左、最後の記録 5"],[["reset","guess","read","undo","run"],"最後の記録 0"],[["left","write","run"],"最後の記録 2"]],[[["run"],"二つ目が出した答え 10"],[["rules:verify","run"],"二つ目が使った数字 まだ待っている"],[["arrived:first","run"],"二つ目が出した答え 7"],[["rules:same","run"],"二つ目が出した答え 7"]],[[["run"],"同じ名前の棚に残った数 6"],[["plan:verified","run"],"同じ名前の棚に残った数 9"]]];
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
