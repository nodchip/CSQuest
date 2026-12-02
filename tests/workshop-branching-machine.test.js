import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopBranchingMachineTrials} from '../src/workshop-branching-machine.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopBranchingMachineTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2,1]);
 assert.deepEqual(trials.lower.run([0]).plot.rows.filter(r=>r[0]==='3'||r[0]==='5').map(r=>r[2]),['n を1減らし、0へジャンプ','3へジャンプ']);
 assert.deepEqual(trials.outputs.run([1]).plot.rows,[['-1','0','0'],['0','0','0'],['1','1','1'],['3','3','4'],['4','4','6']]);
 assert.deepEqual(trials.trace.run([2]).plot.rows.at(-1),['6','終了','0','4']);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-branching-machine';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='low-level-craft')?.available.includes(id)??false;
 assert.equal(visible(["workshop-travelling-code"]),false);
 assert.equal(visible(["workshop-machine-trays"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopBranchingMachineTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-branching-machine";
 const trials=[[[["test","run"],"石を減らした回数 1、控えの合計 1"],[["back","test","run"],"石を減らした回数 3、控えの合計 4"]],[[["zero","run"],"次の札 6番 帳面を閉じる"],[["some","run"],"次の札 1番 残りが偶数か奇数か見る"],[["join","run"],"次の札 0番 残りを調べる"]],[[["step","run"],"次の札 1番 残りが偶数か奇数か見る"],[["round","run"],"残りの石 2、控えの合計 1"],[["round","run"],"残りの石 1、控えの合計 3"],[["round","round","run"],"控えの合計 4、次の札 すべて終えた"]],[[["negative","run"],"数を足した回数 0、控えの合計 0"],[["zero","run"],"初めの残り 0"],[["one","run"],"数を足した回数 1、控えの合計 1"],[["three","run"],"数を足した回数 3、控えの合計 4"],[["four","run"],"数を足した回数 4、控えの合計 6"]]];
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
