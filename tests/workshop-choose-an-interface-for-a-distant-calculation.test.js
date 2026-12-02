import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {networkInterfaceLayers} from '../src/workshop-choose-an-interface-for-a-distant-calculation.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=networkInterfaceLayers;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2]);
 assert.deepEqual(trials.stream.run([trials.stream.answer].flat()).plot.rows.map(r=>r[2]),["まだなし","それぞれの末尾に改行"]);
 assert.deepEqual(trials.mpi.run([trials.mpi.answer].flat()).plot.rows.map(r=>r[2]),["12","12","20"]);
 assert.deepEqual(trials.rpc.run([trials.rpc.answer].flat()).plot.rows.map(r=>r[2]),["8","12"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-choose-an-interface-for-a-distant-calculation';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='communicate-between-workshops-and-devices')?.available.includes(id)??false;
 assert.equal(visible(["workshop-compare-the-workshops-two-new-computing-models"]),false);
 assert.equal(visible(["workshop-choose-how-the-workshops-pass-a-value"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(networkInterfaceLayers).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-choose-an-interface-for-a-distant-calculation";
 const trials=[[[["pieces","take","run"],"依頼の途中で切れた"],[["lines","take","run"],"届いた控えに残して待つ"],[["take","run"],"松印4と鳥印6の二件を読めた"]],[[["send","run"],"青と緑の二人が当てはまる"],[["blue","send","run"],"青の一番に種類12の札が届いた"]],[[["dispatch","second","fileOrder","run"],"鳥印の12を松印の控えに置いてしまった"],[["dispatch","second","fileMark","first","fileMark","run"],"松印8、鳥印12がそろった"]]];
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
