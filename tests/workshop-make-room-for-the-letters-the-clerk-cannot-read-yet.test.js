import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {bufferedDispatch} from '../src/workshop-make-room-for-the-letters-the-clerk-cannot-read-yet.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=bufferedDispatch;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,2]);
 assert.deepEqual(trials.buffer.run([trials.buffer.answer].flat()).plot.rows.map(r=>r[2]),["12","12","刻み3、6、9、12に完了"]);
 assert.deepEqual(trials.full.run([trials.full.answer].flat()).plot.rows.map(r=>r[2]),["場所が空いた時にもう一度渡せる","D はこのままでは処理されない"]);
 assert.deepEqual(trials.rate.run([trials.rate.answer].flat()).plot.rows.map(r=>r[1]),["毎刻み1通","3刻みに1通","最初に受け付ける分は増えるが、やがて一杯"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-make-room-for-the-letters-the-clerk-cannot-read-yet';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='communicate-between-workshops-and-devices')?.available.includes(id)??false;
 assert.equal(visible(["workshop-let-only-the-authorized-guide-read-the-record"]),false);
 assert.equal(visible(["workshop-pack-the-record-so-the-receiver-can-check-it"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(bufferedDispatch).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-make-room-for-the-letters-the-clerk-cannot-read-yet";
 const trials=[[[["noShelf","day","run"],"受付は0、3、6、9。最後は12刻み"],[["shelf","day","run"],"受付は0、1、2、3。最後は12刻み"]],[[["refuse","offer","run"],"棚が満員で、別便の記録もない"],[["hold","offer","work","offer","run"],"空いた棚に最後の封書が入った"]],[[["roomy","flow","run"],"大きな棚も満員になった"],[["pace","flow","run"],"読む間隔に合わせると待つ使いは0人"]]];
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
