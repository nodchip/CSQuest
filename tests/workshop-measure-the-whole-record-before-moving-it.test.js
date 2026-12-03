import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {wholeRecordBeforeMoving} from '../src/workshop-measure-the-whole-record-before-moving-it.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=wholeRecordBeforeMoving;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2,1]);
 assert.deepEqual(trials.fit.run([trials.fit.answer].flat()).plot.rows.map(r=>r[2]),["全て入る","全て入る","終わりが外へ出る","位置は入るが読取り専用"]);
 assert.deepEqual(trials.guard.run([trials.guard.answer].flat()).plot.rows.map(r=>r[2]),["範囲内","範囲外","そのまま進めず、拒否"]);
 assert.deepEqual(trials.tag.run([trials.tag.answer].flat()).plot.rows.map(r=>r[2]),["読取りだけ","読取りだけ。位置10は外","これだけでは権限を示せない"]);
 assert.deepEqual(trials.limits.run([trials.limits.answer].flat()).plot.rows.map(r=>r[1]),["部品ごとの範囲や使える操作を調べる","札を扱う仕様、コンパイラ、記録の大きさと動作を確認","使う値が正しいか、部品が現役かも確認","保護機構の設定、テスト、必要な権限を点検"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-measure-the-whole-record-before-moving-it';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='guard-the-workshops-calculating-machines')?.available.includes(id)??false;
 assert.equal(visible(["workshop-recognize-each-seal-without-confusing-their-marks"]),false);
 assert.equal(visible(["workshop-check-the-source-of-each-unpredictable-mark"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(wholeRecordBeforeMoving).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-measure-the-whole-record-before-moving-it";
 const trials=[[[["run"],"読んだ数 23、26、29、32"],[["request:right","run"],"読んだ数 41、44"],[["request:past","run"],"札の点検 止めた"],[["request:write","run"],"札の点検 止めた"]],[[["run"],"読んだ数 44、47"],[["rule:pass","run"],"札の点検 止めた"],[["request:long","run"],"札の点検 止めた"]],[[["run"],"見えた数 35"],[["slot:10","run"],"見えた数 41"],[["pass:narrow","slot:8","run"],"見えた数 35"],[["slot:10","run"],"札の点検 止めた"],[["pass:blank","slot:8","run"],"札の点検 止めた"]],[[["run"],"今日の番号8と照合 一致"],[["pick:wrong","run"],"読んだ数 38"],[["pick:old","run"],"読んだ数 39"]]];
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
