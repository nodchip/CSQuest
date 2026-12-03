import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {twoPhasesRightExit} from '../src/workshop-send-two-phases-to-the-right-exit.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=twoPhasesRightExit;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2]);
 assert.deepEqual(trials.paths.run([trials.paths.answer].flat()).plot.rows.map(r=>r[3]),["0","0","1","1"]);
 assert.deepEqual(trials.many.run([trials.many.answer].flat()).plot.rows.map(r=>r[2]),["000が100%","000が100%","001、011、101、111が各25%"]);
 assert.deepEqual(trials.interfere.run([trials.interfere.answer].flat()).plot.rows.map(r=>r[2]),["問い合わせの準備","確率はまだ同じ","判定に必要な結果"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-send-two-phases-to-the-right-exit';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='follow-the-workshops-quantum-experiments')?.available.includes(id)??false;
 assert.equal(visible(["workshop-send-two-marks-to-restore-the-light"]),false);
 assert.equal(visible(["workshop-read-the-rule-hidden-in-the-paired-tiles"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(twoPhasesRightExit).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-send-two-phases-to-the-right-exit";
 const trials=[[[["run"],"出口0と出口1の割合 100%、0%"],[["rule:B","run"],"0%、100%"],[["rule:C","run"],"0%、100%"],[["rule:D","run"],"100%、0%"]],[[["run"],"000に出る割合 100%"],[["rule:one","run"],"000に出る割合 100%"],[["rule:half","run"],"ほかに光が出る場所 001、011、101、111"]],[[["run"],"000に出る割合 12.5%"],[["stage:reversed","run"],"000に出る割合 12.5%"],[["stage:combine","run"],"光が姿を見せる出口の数 4"]]];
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
