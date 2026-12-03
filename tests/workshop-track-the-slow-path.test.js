import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopTrackTheSlowPathTrials} from '../src/workshop-track-the-slow-path.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopTrackTheSlowPathTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,2,0,1]);
 assert.deepEqual(trials.paths.run([trials.paths.answer].flat()).plot.rows.map(r=>r[3]),["12","20","12"]);
 assert.deepEqual(trials.instructions.run([trials.instructions.answer].flat()).plot.rows.map(r=>r[2]),["4","5","4"]);
 assert.deepEqual(trials.instructions.run([trials.instructions.answer].flat()).plot.rows.map(r=>r[3]),["1","3","3"]);
 assert.deepEqual(trials.page.run([trials.page.answer].flat()).plot.rows.map(r=>r[1]),["その手元の控え","下の手元の控えや主記憶","OSがページを読み、割当てを更新"]);
 assert.deepEqual(trials.cost.run([trials.cost.answer].flat()).plot.rows.map(r=>r[3]),["9980","200","1000000","1010180"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-track-the-slow-path';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='trust-the-workshop-copy')?.available.includes(id)??false;
 assert.equal(visible(["workshop-the-work-that-cannot-be-shared"]),false);
 assert.equal(visible(["workshop-how-much-more-work"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopTrackTheSlowPathTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-track-the-slow-path";
 const trials=[[[["tick","tick","tick","tick","run"],"ここまでの拍 20"],[["split","tick","tick","tick","tick","run"],"ここまでの拍 12"]],[[["run"],"青の数 1"],[["rule:stall","run"],"終わるまで 5拍"],[["rule:forward","run"],"終わるまで 4拍"]],[[["advance","run"],"手元で見つかった"],[["room","advance","advance","run"],"保管棚で見つかった"],[["deep","advance","advance","advance","run"],"届いた巻物で仕事を再開した"]],[[["run"],"遠くから取り寄せた拍 1000000"],[["retrieval:none","run"],"遠くから取り寄せた拍 0"]]];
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
