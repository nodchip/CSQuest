import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopRunTheSamePlanWithDifferentToolsTrials} from '../src/workshop-run-the-same-plan-with-different-tools.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopRunTheSamePlanWithDifferentToolsTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[2,0,1,0]);
 assert.deepEqual(trials.layers.run([trials.layers.answer].flat()).plot.rows.map(r=>r[0]),["ハードウェアとサーバー","ソフトウェアの実行環境","OSの環境","サービス","ネットワーク"]);
 assert.deepEqual(trials.independent.run([trials.independent.answer].flat()).plot.rows.map(r=>r[2]),["操作を始められない","見える","拒否"]);
 assert.deepEqual(trials.portable.run([trials.portable.answer].flat()).plot.rows.map(r=>r[1]),["2、4、9","2、4、9","この実験では未確認"]);
 assert.deepEqual(trials.select.run([trials.select.answer].flat()).plot.rows.map(r=>r[0]),["別のCPUの命令を動かす","特定のファイルだけを読ませる","実行する部品を複数の実行環境に移す"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-run-the-same-plan-with-different-tools';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='share-one-machine-with-many-workrooms')?.available.includes(id)??false;
 assert.equal(visible(["workshop-align-two-maps-before-opening-a-box"]),false);
 assert.equal(visible(["workshop-make-a-workroom-inside-a-workroom"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopRunTheSamePlanWithDifferentToolsTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
