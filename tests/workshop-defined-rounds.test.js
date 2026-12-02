import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopDefinedRoundsTrials} from '../src/workshop-defined-rounds.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopDefinedRoundsTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2]);
 assert.deepEqual(trials.checking.run([trials.checking.answer].flat()).plot.rows.map(r=>r[2]),["1","1","3"]);
 assert.deepEqual(trials.control.run([trials.control.answer].flat()).plot.rows.map(r=>r[2]),["記録","今回だけ飛ばす","記録","ここで終了","ここには進まない"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-defined-rounds';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='language-choices')?.available.includes(id)??false;
 assert.equal(visible(["workshop-changing-language-needs"]),false);
 assert.equal(visible(["workshop-consistent-defaults"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(workshopDefinedRoundsTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-defined-rounds";
 const trials=[[[["run"],"実際の見回り 0回"],[["when:after","run"],"実際の見回り 1回"],[["limit:three","run"],"実際の見回り 3回"]],[[["run"],"記録した札 1、終えた札 2"],[["unread:skip","run"],"記録した札 1、3、終えた札 4"],[["broken:skip","run"],"記録した札 1、3、5"]],[[["work","run"],"次にすること 初めの回数を決める"],[["begin","test","work","run"],"終えた見回り 1回"],[["count","test","work","count","test","run"],"見回りは終わり はい"]]];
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
