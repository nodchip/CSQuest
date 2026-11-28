import test from 'node:test';
import assert from 'node:assert/strict';
import {changeValleySlowly} from '../src/workshop-change-the-valley-slowly-to-find-the-lowest-place.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=changeValleySlowly;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,2]);
 assert.deepEqual(trials.gap.run([trials.gap.answer].flat()).plot.rows.map(r=>r[2]),["2","約1.414","2"]);
 assert.deepEqual(trials.time.run([trials.time.answer].flat()).plot.rows.map(r=>r[2]),["ほぼ最初の分布","まだ差がある","低い状態を高確率で測る","2候補・雑音なし"]);
 assert.deepEqual(trials.method.run([trials.method.answer].flat()).plot.rows.map(r=>r[2]),["経路の間隔、時間","雑音・制約の写し方、結果の確認","回路の深さ、装置、解を得る確率"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-change-the-valley-slowly-to-find-the-lowest-place';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='follow-the-workshops-quantum-experiments')?.available.includes(id)??false;
 assert.equal(visible(["workshop-choose-the-new-seal-for-each-message"]),false);
 assert.equal(visible(["workshop-join-the-light-pairs-between-three-towers"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(changeValleySlowly).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
