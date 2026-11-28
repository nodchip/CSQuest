import test from 'node:test';
import assert from 'node:assert/strict';
import {rightResultAfterGuess} from '../src/workshop-keep-the-right-result-after-a-guess.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=rightResultAfterGuess;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[2,0,1,2]);
 assert.deepEqual(trials.predict.run([trials.predict.answer].flat()).plot.rows.map(r=>r[3]),["分岐する","分岐する","分岐しない","分岐しない","分岐しない","分岐しない"]);
 assert.deepEqual(trials.speculate.run([trials.speculate.answer].flat()).plot.rows.map(r=>r[3]),["0のまま","0のまま","0のまま","2"]);
 assert.deepEqual(trials.tags.run([trials.tags.answer].flat()).plot.rows.map(r=>r[3]),["T1の値6","T2の値7","T3の値9"]);
 assert.deepEqual(trials.commit.run([trials.commit.answer].flat()).plot.rows.map(r=>r[2]),["I2はT1を待つ。I3は先に実行できる","R2は7、最終のR1は9","外れた経路の結果を反映しない"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-keep-the-right-result-after-a-guess';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='choose-the-workshops-machines-under-real-limits')?.available.includes(id)??false;
 assert.equal(visible(["workshop-count-the-clocks-that-each-order-needs"]),false);
 assert.equal(visible(["workshop-compare-speed-with-energy-and-space"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(rightResultAfterGuess).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
