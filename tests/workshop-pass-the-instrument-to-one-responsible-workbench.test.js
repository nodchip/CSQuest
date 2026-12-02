import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {resourceOwnershipTransfer} from '../src/workshop-pass-the-instrument-to-one-responsible-workbench.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=resourceOwnershipTransfer;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,2]);
 assert.deepEqual(trials.transfer.run([trials.transfer.answer].flat()).plot.rows.map(r=>r[2]),["西","東","次に借りる係"]);
 assert.deepEqual(trials.failure.run([trials.failure.answer].flat()).plot.rows.map(r=>r[1]),["使用中は計測器を保持する","計測器を処理して返す","返されたことを確認して借りる"]);
 assert.deepEqual(trials.borrow.run([trials.borrow.answer].flat()).plot.rows.map(r=>r[1]),["資源の寿命と返却を受け持つ","所有側が保っている間の操作だけができる"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-pass-the-instrument-to-one-responsible-workbench';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='coordinate-the-workshops-parallel-activities')?.available.includes(id)??false;
 assert.equal(visible(["workshop-publish-a-new-record-without-changing-the-copy-being-read"]),false);
 assert.equal(visible(["workshop-see-who-can-finish-while-the-shared-work-progresses"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(resourceOwnershipTransfer).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-pass-the-instrument-to-one-responsible-workbench";
 const trials=[[[["move","west","run"],"西の手元には量りがない"],[["east","run"],"東で荷を量った"]],[[["keep","fail","run"],"量りが東に残り、次の係は借りられない"],[["return","fail","run"],"仕事は中断したが、量りは棚に戻った"]],[[["borrow","east","run"],"東は一時だけ使い、西が返す"],[["end","east","run"],"借りる約束は終わり、東は使えない"],[["move","east","run"],"東が引き受け、使って返せる"]]];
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
