import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {protectedRecordDelivery} from '../src/workshop-let-only-the-authorized-guide-read-the-record.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=protectedRecordDelivery;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,2]);
 assert.deepEqual(trials.peer.run([trials.peer.answer].flat()).plot.rows.map(r=>r[2]),["本文の機密性と通信中の改変検出","保護なし"]);
 assert.deepEqual(trials.role.run([trials.role.answer].flat()).plot.rows.map(r=>r[2]),["401","403","200"]);
 assert.deepEqual(trials.scope.run([trials.scope.answer].flat()).plot.rows.map(r=>r[2]),["端末内部と保管後は別","役割の更新や取得後の扱い"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-let-only-the-authorized-guide-read-the-record';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='communicate-between-workshops-and-devices')?.available.includes(id)??false;
 assert.equal(visible(["workshop-send-separate-tag-piles-and-sum-the-replies"]),false);
 assert.equal(visible(["workshop-collect-two-depots-reports-without-waiting-in-line"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(protectedRecordDelivery).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-let-only-the-authorized-guide-read-the-record";
 const trials=[[[["seal","send","run"],"送り先を確かめるまでは預けない"],[["check","send","run"],"案内所の印を確かめ、封をしたまま届けた"]],[[["unknown","run"],"誰か分からないので渡さなかった"],[["visitor","run"],"見学者には閲覧の許しがない"],[["guide","run"],"案内係だけが帳面を開けた"]],[[["desk","inspect","run"],"送り届けた後の帳面は開いた机の上"],[["locker","inspect","run"],"保管中は案内係が鍵を持つ"]]];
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
