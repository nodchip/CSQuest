import test from 'node:test';
import assert from 'node:assert/strict';
import {universalTapeRuleCases} from '../src/workshop-put-the-instructions-on-the-reading-bench.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=universalTapeRuleCases;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,0]);
 assert.deepEqual(trials.oneMove.run([trials.oneMove.answer].flat()).plot.rows.map(r=>r[3]),["読む","読む","終わり"]);
 assert.deepEqual(trials.twoTapes.run([trials.twoTapes.answer].flat()).plot.rows.map(r=>r[1]),["それぞれの読取り位置を一度に参照","仕切りと位置印で二つの帯を表し、一帯を走査して位置と中身を更新","必要な区画を広げ、仕切りや後ろの区画をずらす"]);
 assert.deepEqual(trials.changeTable.run([trials.changeTable.answer].flat()).plot.rows.map(r=>r[1]),["規則を順に引いて10とし、終わりの規則で停止","規則は違うが、同じ読取り機で01として停止","帯を読み書きする道具の決まりと巻物を印に直して受け取り、読み書きの一手ずつをまねる"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-put-the-instructions-on-the-reading-bench';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='match-a-rule-to-a-machine')?.available.includes(id)??false;
 assert.equal(visible(["workshop-tell-exactly-which-half-the-pattern-remembers"]),false);
 assert.equal(visible(["workshop-compare-the-same-calculation-on-different-models"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(universalTapeRuleCases).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
