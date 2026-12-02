import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopOrderedMemoryTrials} from '../src/workshop-ordered-memory.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopOrderedMemoryTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2,1]);
 const rows=trials.sequential.run([1]).plot.rows;
 assert.equal(rows.length,6);
 assert.deepEqual([...new Set(rows.map(r=>r.slice(1).join(',')))].sort(),['0,1','1,0','1,1']);
 assert.match(trials.publish.run([2]).plot.rows[0][1],/acquire/);
 assert.deepEqual(trials.targets.run([1]).plot.rows.map(r=>r.slice(1)),[['stlr','movl'],['ldar','movl'],['str','movl']]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-ordered-memory';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='parallel-work')?.available.includes(id)??false;
 assert.equal(visible(["workshop-confirmed-parcels"]),false);
 assert.equal(visible(["workshop-guarded-tray"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopOrderedMemoryTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-ordered-memory";
 const trials=[[[["Ry","run"],"仕事の順 まだ始めていない"],[["Wx","Ry","Wy","Rx","run"],"西が読んだ数 0、東が読んだ数 1"],[["reset","Wx","Wy","Ry","Rx","run"],"西が読んだ数 1、東が読んだ数 1"]],[[["none","run"],"同じ帳面を扱うときの結果を確約できない"],[["together","run"],"二人とも0を読む順はない"],[["separate","run"],"共通の順は約束されない"]],[[["signal","write","read","run"],"札の数までは確かめられない"],[["loose","look","run"],"札の数までは確かめられない"],[["signal","read","run"],"預けられた札の数3を受け取った"]],[[["test","run"],"先に書いたことを示す印を付ける"],[["take","test","run"],"合図を先に見たことを示す印を付ける"],[["guides","test","run"],"台に決められた受け渡し順を使う"],[["bare","test","run"],"札の順までは約束しない"]]];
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
