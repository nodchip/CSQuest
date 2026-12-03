import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {eachInstructionBegins} from '../src/workshop-find-where-each-instruction-begins.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=eachInstructionBegins;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,2,0]);
 assert.deepEqual(trials.length.run([trials.length.answer].flat()).plot.rows.map(r=>r[3]),["4バイト","2バイト","この例は2または4バイト"]);
 assert.deepEqual(trials.walk.run([trials.walk.answer].flat()).plot.rows.map(r=>r[3]),["4","6","10","12"]);
 assert.deepEqual(trials.operands.run([trials.operands.answer].flat()).plot.rows.map(r=>r[2]),["スタックの上から二つ","累算器と番地A","xとy","x6とx7"]);
 assert.deepEqual(trials.trade.run([trials.trade.answer].flat()).plot.rows.map(r=>r[1]),["今回の4命令は12バイト。全て4バイトなら16バイト","命令の長さを識別して次の位置へ進む","レジスタを別々に指定できる形式と、共通の欄を使う形式がある"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-find-where-each-instruction-begins';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='see-how-the-workshop-runs-its-instructions')?.available.includes(id)??false;
 assert.equal(visible(["workshop-keep-the-shared-count-correct"]),false);
 assert.equal(visible(["workshop-find-three-reasons-the-line-must-wait"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(eachInstructionBegins).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-find-where-each-instruction-begins";
 const trials=[[[["run"],"読んだあとの作業皿 4"],[["form:short","run"],"読んだあとの作業皿 この台では読めない"],[["bench:mixed","run"],"札が使う枠 2、読んだあとの作業皿 4"],[["form:long","run"],"札が使う枠 4、読んだあとの作業皿 4"]],[[["spot:0","spot:2","run"],"選んだ位置が先頭でなかった試行 2番"],[["spot:4","spot:6","spot:10","run"],"読んだ先頭の位置 0、4、6、10"]],[[["run"],"札に書いた場所の数 0"],[["style:acc","run"],"札に書いた場所の数 1"],[["style:two","run"],"札に書いた場所の数 2"],[["style:three","run"],"白の皿に13、赤6と青7はそのまま"]],[[["run"],"棚で使う枠 16"],[["format:all","run"],"短い札では作れない"],[["format:mixed","run"],"棚で使う枠 12、四枚とも指図を渡せたか 四枚とも使えた"]]];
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
