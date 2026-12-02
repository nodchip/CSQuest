import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {staticResourceAndPathAnalysis} from '../src/workshop-estimate-workbench-space-before-running-the-jobs.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=staticResourceAndPathAnalysis;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2]);
 assert.deepEqual(trials.stack.run([trials.stack.answer].flat()).plot.rows.map(r=>r[2]),["88バイト","280バイト"]);
 assert.deepEqual(trials.parallel.run([trials.parallel.answer].flat()).plot.rows.map(r=>r[1]),["280バイト","280×4バイト","別に調べる"]);
 assert.deepEqual(trials.claims.run([trials.claims.answer].flat()).plot.rows.map(r=>r[1]),["条件に応じた上限、経路、記録の大きさ","実際の待ち、処理の時間、装置の消費"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-estimate-workbench-space-before-running-the-jobs';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='test-the-workshops-parallel-designs')?.available.includes(id)??false;
 assert.equal(visible(["workshop-read-the-checkers-evidence-for-the-guild-gate"]),false);
 assert.equal(visible(["workshop-keep-the-guild-counter-open-for-valid-requests"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(staticResourceAndPathAnalysis).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-estimate-workbench-space-before-running-the-jobs";
 const trials=[[[["kind:small","run"],"合わせた幅 88目盛り"],[["kind:large","run"],"合わせた幅 280目盛り"]],[[["large:4","run"],"全部の幅 1120目盛り"],[["large:3","run"],"全部の幅 928目盛り"]],[[["arrival:spread","run"],"二番目の荷が待つ時間 0刻"],[["arrival:together","run"],"二番目の荷が待つ時間 3刻"]]];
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
