import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopPacketLoadTrials} from '../src/workshop-packet-load.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopPacketLoadTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2,1]);
 assert.deepEqual(trials.messages.run([1]).plot.rows,[['1','8','4','32','36'],['4','2','7','14','36'],['8','1','11','11','36']]);
 assert.deepEqual(trials.parallel.run([2]).plot.rows,[['1','8','17','17','17'],['2','4','14','12','14'],['4','2','16','6','16'],['8','1','20','0','20']]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-packet-load';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='parallel-work')?.available.includes(id)??false;
 assert.equal(visible(["workshop-joined-batches"]),false);
 assert.equal(visible(["workshop-archive-api"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopPacketLoadTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-packet-load";
 const trials=[[[["run"],"出した便 8便"],[["size:eight","run"],"出した便 1便"]],[[["run"],"最初の知らせ 4刻目、八件全部 32刻目"],[["size:eight","run"],"最初の知らせ 11刻目、八件全部 11刻目"],[["size:four","run"],"最初の知らせ 7刻目、八件全部 14刻目"]],[[["run"],"全員が終わる時点 17刻目"],[["size:two","run"],"全員が終わる時点 14刻目"],[["size:four","run"],"全員が終わる時点 16刻目"],[["size:eight","run"],"東の係が終わる時点 担当なし"]],[[["size:eight","run"],"締切に間に合ったか 間に合わなかった"],[["size:one","run"],"締切に間に合ったか 間に合った"],[["need:all","size:eight","run"],"締切に間に合ったか 間に合った"],[["need:both","size:four","run"],"締切に間に合ったか 間に合った"]]];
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
