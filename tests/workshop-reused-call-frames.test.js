import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopReusedCallFramesTrials} from '../src/workshop-reused-call-frames.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopReusedCallFramesTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2,1]);
 assert.deepEqual(trials.compare.run([1]).plot.rows,[['0','0','0','1','0'],['1','1','1','2','1'],['4','10','10','5','10']]);
 assert.deepEqual(trials.tail.run([0]).plot.rows.map(r=>r[2]),['callq normal','jmp tail']);
 assert.deepEqual(trials.arguments.run([2]).plot.rows.map(r=>r.slice(1)),[['5','7','5'],['5','7','7']]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-reused-call-frames';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='low-level-craft')?.available.includes(id)??false;
 assert.equal(visible(["workshop-machine-trays"]),false);
 assert.equal(visible(["workshop-branching-machine"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopReusedCallFramesTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-reused-call-frames";
 const trials=[[[["run"],"机を使った最大数 1"],[["method:ordinary","run"],"合計 10、机を使った最大数 5"],[["method:tail","run"],"合計 10、机を使った最大数 1"]],[[["ordinary","advance","run"],"答えを待つ机 2"],[["advance","advance","advance","run"],"仕上がった合計 3"],[["tail","advance","run"],"答えを待つ机 なし"],[["advance","run"],"仕上がった合計 3"]],[[["copy","work","run"],"元の札に書かれた数 5、隣の人が出した答え 7"],[["original","work","run"],"元の札に書かれた数 7、隣の人が出した答え 7"]],[[["send","run"],"空くまで残す仕事 返った答えに4を足す"],[["work","run"],"返す答え 7"],[["return","run"],"仕上がった合計 11"]]];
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
