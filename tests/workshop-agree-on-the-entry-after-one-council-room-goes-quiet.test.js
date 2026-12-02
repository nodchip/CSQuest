import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {quorumLogsAndElection} from '../src/workshop-agree-on-the-entry-after-one-council-room-goes-quiet.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=quorumLogsAndElection;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2]);
 assert.deepEqual(trials.majority.run([trials.majority.answer].flat()).plot.rows.map(r=>r[1]),["1","2","3"]);
 assert.deepEqual(trials.overlap.run([trials.overlap.answer].flat()).plot.rows.map(r=>r[1]),["A、B、C","C、D、E","C"]);
 assert.deepEqual(trials.terms.run([trials.terms.answer].flat()).plot.rows.map(r=>r[1]),["投票の期と記録の新しさを確かめる","先に得た応答の中で受理済みの提案を調べる"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-agree-on-the-entry-after-one-council-room-goes-quiet';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='communicate-between-workshops-and-devices')?.available.includes(id)??false;
 assert.equal(visible(["workshop-place-a-record-in-the-other-workshops-allowed-tray"]),false);
 assert.equal(visible(["workshop-read-the-latest-entries-and-keep-their-causes"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(quorumLogsAndElection).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-agree-on-the-entry-after-one-council-room-goes-quiet";
 const trials=[[[["b","seal","run"],"二か所では決められない"],[["c","seal","run"],"三か所で舟を出すと決まった"]],[[["d","e","inspect","run"],"まだ二か所なので過半数ではない"],[["c","inspect","run"],"前の集まりと重なるのは丙"]],[[["stale","vote","run"],"古い控えだけでは票が二つ"],[["current","vote","run"],"控えがそろった丙に三票以上"],[["pledge","run"],"いちばん新しい受理済みの札は二番、舟を出す"]]];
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
