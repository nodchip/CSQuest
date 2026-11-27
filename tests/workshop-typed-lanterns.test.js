import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopTypedLanternsTrials} from '../src/workshop-typed-lanterns.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopTypedLanternsTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2,1]);
 assert.deepEqual(trials.scalar.run([1]).plot.rows.map(r=>r[0]),['u8','f64','bool','char']);
 assert.deepEqual(trials.built.run([0]).plot.rows.map(r=>r[0]),['記録・組','タグ付きの和','長さを決めた配列','長さが変わる列','関数','参照']);
 assert.deepEqual(trials.legal.run([1]).plot.rows.map(r=>r.slice(1)),[['つながる','点灯','消灯'],['最初の道具が受け取れない','未実行','未実行'],['つながる','消灯','点灯']]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-typed-lanterns';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='typed-lanterns')?.available.includes(id)??false;
 assert.equal(visible(["workshop-debug-breakpoint"]),false);
 assert.equal(visible(["workshop-debug-repair"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopTypedLanternsTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
