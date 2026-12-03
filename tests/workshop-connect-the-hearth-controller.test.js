import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {hearthController} from '../src/workshop-connect-the-hearth-controller.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=hearthController;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,2,0]);
 assert.deepEqual(trials.connect.run([trials.connect.answer].flat()).plot.rows.map(r=>r[2]),["取得する番地と命令","温度を表す値","測定値、しきい値、比較結果","加熱するか止めるかの指示"]);
 assert.deepEqual(trials.memory.run([trials.memory.answer].flat()).plot.rows.map(r=>r[1]),["共有のメモリからPCの示す場所を読む","命令用の記憶を読む","指図の手元の控えを使う経路"]);
 assert.deepEqual(trials.decide.run([trials.decide.answer].flat()).plot.rows.map(r=>r[2]),["1で加熱","1で加熱","0で停止","0で停止"]);
 assert.deepEqual(trials.restart.run([trials.restart.answer].flat()).plot.rows.map(r=>r[2]),["手順を読み、設定を取得","新しくセンサーを読み直す","有効な温度を確かめて運転"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-connect-the-hearth-controller';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='see-how-the-workshop-runs-its-instructions')?.available.includes(id)??false;
 assert.equal(visible(["workshop-keep-a-message-picture-and-chime"]),false);
 assert.equal(visible(["workshop-pack-records-so-another-shop-can-read-them"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(hearthController).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-connect-the-hearth-controller";
 const trials=[[[["fetch","run"],"開いた手順書 読んだ"],[["read","run"],"台に置いた温度 16度"],[["compare","run"],"20度より低いか 低い"],[["output","run"],"炉 火を入れた"]],[[["run"],"読むのにかかった時間 2刻"],[["layout:split","run"],"読むのにかかった時間 1刻"],[["layout:local","run"],"手順も数も手元の別々の控え"],[["copies:empty","run"],"読むのにかかった時間 2刻"]],[[["run"],"炉 火を入れた"],[["temp:19","run"],"炉 火を入れた"],[["temp:20","run"],"炉 火を止めた"],[["temp:24","run"],"炉 火を止めた"],[["temp:20","rule:through","run"],"20度で火を入れてしまった"]],[[["power","run"],"台に置いた温度 まだない"],[["fetch","read","compare","output","run"],"炉 火を入れた"]]];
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
