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
