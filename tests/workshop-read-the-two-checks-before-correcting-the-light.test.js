import test from 'node:test';
import assert from 'node:assert/strict';
import {twoChecksCorrectLight} from '../src/workshop-read-the-two-checks-before-correcting-the-light.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=twoChecksCorrectLight;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2,0]);
 assert.deepEqual(trials.control.run([trials.control.answer].flat()).plot.rows.map(r=>r[2]),["11刻","15刻","12刻以内"]);
 assert.deepEqual(trials.mitigate.run([trials.mitigate.answer].flat()).plot.rows.map(r=>r[2]),["0から1への誤り","1から0への誤り","この模型で補正する推定60%"]);
 assert.deepEqual(trials.correct.run([trials.correct.answer].flat()).plot.rows.map(r=>r[2]),["そのまま","左にX","中央にX","右にX","右にXでは111。二反転は直らない"]);
 assert.deepEqual(trials.length.run([trials.length.answer].flat()).plot.rows.map(r=>r[2]),["再較正、推定の誤差","独立5%なら理想の失敗は0.725%","測定自体の誤り、繰り返し、論理ゲートの保護"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-read-the-two-checks-before-correcting-the-light';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='follow-the-workshops-quantum-experiments')?.available.includes(id)??false;
 assert.equal(visible(["workshop-make-the-marked-shelves-easier-to-find"]),false);
 assert.equal(visible(["workshop-match-the-qubit-to-the-signal-it-leaves"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(twoChecksCorrectLight).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
