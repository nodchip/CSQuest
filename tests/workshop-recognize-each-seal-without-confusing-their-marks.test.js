import test from 'node:test';
import assert from 'node:assert/strict';
import {recognizeEachSeal} from '../src/workshop-recognize-each-seal-without-confusing-their-marks.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=recognizeEachSeal;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2,1]);
 assert.deepEqual(trials.start.run([trials.start.answer].flat()).plot.rows.map(r=>r[2]),["次の部品の許可と署名を調べる","起動した版と期待した版を照合","登録した個体の特徴と照合"]);
 assert.deepEqual(trials.identify.run([trials.identify.answer].flat()).plot.rows.map(r=>r[2]),["同じ装置","同じ装置","同じ装置","別の装置","別の装置"]);
 assert.deepEqual(trials.threshold.run([trials.threshold.answer].flat()).plot.rows.map(r=>r[2]),["0件","0件","1件","1件"]);
 assert.deepEqual(trials.repeat.run([trials.repeat.answer].flat()).plot.rows.map(r=>r[2]),["登録と承認の権限を確認","似た特徴が出る時の誤受入れ","装置や環境が変われば再検査"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-recognize-each-seal-without-confusing-their-marks';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='guard-the-workshops-calculating-machines')?.available.includes(id)??false;
 assert.equal(visible(["workshop-seal-the-records-at-the-right-workbench"]),false);
 assert.equal(visible(["workshop-give-each-workroom-a-separate-map"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(recognizeEachSeal).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
