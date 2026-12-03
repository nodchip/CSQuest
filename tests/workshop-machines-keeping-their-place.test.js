import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopMachinesKeepingTheirPlaceTrials} from '../src/workshop-machines-keeping-their-place.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopMachinesKeepingTheirPlaceTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,[1,3,2,0],2]);
 assert.deepEqual(trials.machine.run([trials.machine.answer].flat()).plot.rows.map(r=>r[1]),["読む → 分岐 → 停止","読む → 分岐 → 足す → 書く → 停止"]);
 assert.deepEqual(trials.alternate.run([trials.alternate.answer].flat()).plot.rows.map(r=>r[2]),["0","5"]);
 assert.deepEqual(trials.connection.run([trials.connection.answer].flat()).plot.rows.map(r=>r[1]),["SYN-SENT","ESTABLISHED","FIN-WAIT-2","TIME-WAIT","CLOSED"]);
 assert.deepEqual(trials.observed.run([trials.observed.answer].flat()).plot.rows.map(r=>r[1]),["ESTABLISHED","FIN_WAIT_2","TIME_WAIT"]);
 assert.deepEqual(trials.observed.run([trials.observed.answer].flat()).plot.rows.map(r=>r[2]),["ESTABLISHED","CLOSE_WAIT","該当する接続なし"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-machines-keeping-their-place';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='clock-state-and-work')?.available.includes(id)??false;
 assert.equal(visible(["workshop-gate-through-one-shift"]),false);
 assert.equal(visible(["workshop-one-state-from-many-trails"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopMachinesKeepingTheirPlaceTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-machines-keeping-their-place";
 const trials=[[[["advance","advance","run"],"次の札 4番"],[["three","advance","advance","run"],"次の札 2番"]],[[["run"],"仕掛けの答え 0"],[["seed:three","run"],"仕掛けの答え 5"]],[[["connect","run"],"まだ呼びかけていない"],[["start","connect","close","reply","run"],"受取りも終わって待機"]],[[["run"],"どちらも便りを送れる"],[["at:half","run"],"北だけ返事を待つ"],[["at:done","run"],"南は窓口を閉じた"]]];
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
