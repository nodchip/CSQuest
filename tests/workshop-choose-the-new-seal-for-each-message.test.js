import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {newSealEachMessage} from '../src/workshop-choose-the-new-seal-for-each-message.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=newSealEachMessage;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2]);
 assert.deepEqual(trials.purpose.run([trials.purpose.answer].flat()).plot.rows.map(r=>r[2]),["正しい受取鍵では32バイトが一致","公開の固定例で署名を確認","対応する仕組みを別に選ぶ"]);
 assert.deepEqual(trials.fixture.run([trials.fixture.answer].flat()).plot.rows.map(r=>r[2]),["別の受取鍵では得た秘密が一致しない","共有秘密は32バイト","別の文では拒否。署名長3,309バイト"]);
 assert.deepEqual(trials.migration.run([trials.migration.answer].flat()).plot.rows.map(r=>r[2]),["依存先と保つべき期間","互換性・拒否時の扱い・大きさと時間","承認した方式を実際に使う証拠"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-choose-the-new-seal-for-each-message';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='follow-the-workshops-quantum-experiments')?.available.includes(id)??false;
 assert.equal(visible(["workshop-match-the-qubit-to-the-signal-it-leaves"]),false);
 assert.equal(visible(["workshop-read-the-two-checks-before-correcting-the-light"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(newSealEachMessage).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-choose-the-new-seal-for-each-message";
 const trials=[[[["run"],"仕事を引き受けられるか 用意できる"],[["job:verify","run"],"この道具では足りない"],[["tool:author","run"],"仕事を引き受けられるか 用意できる"],[["job:hide","tool:notice","run"],"仕事を引き受けられるか 用意できる"]],[[["run"],"送った包みの大きさ 1088"],[["example:bad","run"],"二人の印が違い"],[["check:author","run"],"文と印が合わず"],[["example:good","run"],"書いた人の印の大きさ 3309"]],[[["run"],"保管の短い便は次"],[["parcel:kept","run"],"受取先と道具がそろわなかった"],[["there:ready","run"],"同じ封を両側で確認した"],[["parcel:daily","run"],"保管の短い便は次"]]];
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
