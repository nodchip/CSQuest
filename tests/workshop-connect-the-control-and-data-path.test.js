import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {controlAndDataPath} from '../src/workshop-connect-the-control-and-data-path.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=controlAndDataPath;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,2,1]);
 assert.deepEqual(trials.parts.run([trials.parts.answer].flat()).plot.rows.map(r=>r[2]),["命令番号を制御器へ渡す","演算、どこに書くか、次のPCを選ぶ","必要な経路の値をもう一度レジスタや記憶に置く","余分な状態の更新をやめる"]);
 assert.deepEqual(trials.keep.run([trials.keep.answer].flat()).plot.rows.map(r=>r[3]),["3のまま","3のまま","3のまま","8"]);
 assert.deepEqual(trials.skip.run([trials.skip.answer].flat()).plot.rows.map(r=>r[3]),["3のまま","3のまま","3のまま","3のまま"]);
 assert.deepEqual(trials.check.run([trials.check.answer].flat()).plot.rows.map(r=>r[1]),["次に3を読む","作業8、記憶1は8","記憶0は7を保つ"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-connect-the-control-and-data-path';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='choose-the-path-that-runs-the-workshops-machine')?.available.includes(id)??false;
 assert.equal(visible(["workshop-choose-how-deep-the-calculation-line-goes"]),false);
 assert.equal(visible(["workshop-run-the-independent-orders-first"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(controlAndDataPath).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-connect-the-control-and-data-path";
 const trials=[[[["run"],"二番目の棚の数 0"],[["stop:off","run"],"二番目の棚の数 8"]],[[["tick","run"],"作業皿の数 7"],[["tick","tick","run"],"次に読む札 3番"],[["tick","tick","tick","run"],"作業皿の数 8、二番目の棚の数 8"]],[[["tick","run"],"作業皿の数 15"],[["tick","tick","run"],"次に読む札 5番"],[["tick","run"],"作業皿の数 0、二番目の棚の数 3"]],[[["run"],"最初の棚の数 7、作業皿の数 8、二番目の棚の数 8"],[["input:15","run"],"最初の棚の数 15、作業皿の数 0、二番目の棚の数 3"]]];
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
