import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopMeasureWhatTheVirtualWorkroomAddsTrials} from '../src/workshop-measure-what-the-virtual-workroom-adds.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopMeasureWhatTheVirtualWorkroomAddsTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2,0]);
 assert.deepEqual(trials.exits.run([trials.exits.answer].flat()).plot.rows.map(r=>r[2]),["1000 ns","1320 ns","1080 ns"]);
 assert.deepEqual(trials.emulation.run([trials.emulation.answer].flat()).plot.rows.map(r=>r[2]),["0.21 ms","1.83 ms"]);
 assert.deepEqual(trials.paths.run([trials.paths.answer].flat()).plot.rows.map(r=>r[0]),["CPUの実行","メモリを使う","装置を使う"]);
 assert.deepEqual(trials.compare.run([trials.compare.answer].flat()).plot.rows.map(r=>r[0]),["別々に頼む","まとめて頼む","同じ負荷で両方を比べる"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-measure-what-the-virtual-workroom-adds';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='share-one-machine-with-many-workrooms')?.available.includes(id)??false;
 assert.equal(visible(["workshop-make-a-workroom-inside-a-workroom"]),false);
 assert.equal(visible(["workshop-run-the-same-plan-with-different-tools"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopMeasureWhatTheVirtualWorkroomAddsTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-measure-what-the-virtual-workroom-adds";
 const trials=[[[["run"],"全部の時間 1000刻"],[["mode:single","run"],"全部の時間 1320刻"],[["mode:grouped","run"],"全部の時間 1080刻"]],[[["run"],"合計 24、読み分けた印 0枚"],[["mode:read","run"],"合計 24、読み分けた印 12枚"],[["size:large","run"],"合計 80、読み分けた印 24枚"],[["mode:direct","run"],"合計 80"]],[[["run"],"時間が増える所 門番との往復"],[["job:memory","run"],"調べ直した案内 4件"],[["support:reuse","run"],"調べ直した案内 2件"],[["job:io","run"],"台に荷が届いた回数 1回"]],[[["run"],"最初の一件 3刻、全部の仕上がり 12刻"],[["mode:grouped","run"],"最初の一件 6刻、全部の仕上がり 9刻"]]];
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
