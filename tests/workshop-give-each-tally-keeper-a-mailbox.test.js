import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {actorTallyMailboxes} from '../src/workshop-give-each-tally-keeper-a-mailbox.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=actorTallyMailboxes;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,2,0]);
 assert.deepEqual(trials.actor.run([trials.actor.answer].flat()).plot.rows.map(r=>r[2]),["自分の合計","自分の合計"]);
 assert.deepEqual(trials.west.run([trials.west.answer].flat()).plot.rows.map(r=>r[1]),["9","12","12を返す"]);
 assert.deepEqual(trials.across.run([trials.across.answer].flat()).plot.rows.map(r=>r[1]),["西の受け箱の中","東の受け箱の中","この例で順序の指定なし"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-give-each-tally-keeper-a-mailbox';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='split-and-coordinate-work-in-the-workshop')?.available.includes(id)??false;
 assert.equal(visible(["workshop-count-many-signals-with-fewer-shared-updates"]),false);
 assert.equal(visible(["workshop-let-many-calculators-filter-and-sum-the-tags"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(actorTallyMailboxes).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-give-each-tally-keeper-a-mailbox";
 const trials=[[[["postWest","postEast","east","run"],"東の帳面だけが10になった"],[["west","run"],"西の帳面は12になった"]],[[["ask","west","run"],"西から9と返した"],[["add","ask","west","west","run"],"西から12と返した"]],[[["east","east","west","west","run"],"返事は東10、西12の順"],[["reset","west","west","east","east","run"],"返事は西12、東10の順"]]];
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
