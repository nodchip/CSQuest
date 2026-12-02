import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopChangingLanguageNeedsTrials} from '../src/workshop-changing-language-needs.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopChangingLanguageNeedsTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2]);
 assert.deepEqual(trials.waiting.run([trials.waiting.answer].flat()).plot.rows.map(r=>r[1]),["返事を待つ地点へ進む","別の荷物の札を記す","返事が届いたので先の仕事を再開"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-changing-language-needs';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='language-choices')?.available.includes(id)??false;
 assert.equal(visible(["workshop-parallel-workrooms"]),false);
 assert.equal(visible(["workshop-three-styles","workshop-waiting-results"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(workshopChangingLanguageNeedsTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-changing-language-needs";
 const trials=[[[["run"],"見つけた荷物 灯油"],[["layout:changed","run"],"見つけた荷物 地図"],[["find:mark","run"],"見つけた荷物 灯油"]],[[["ask","run"],"旅先の仕事 返事待ち"],[["local","run"],"受付の記録 別の荷札を記した"],[["arrive","continue","run"],"旅先の仕事 済んだ"]],[[["run"],"台の状態 開いた"],[["tool:count","run"],"集めた数 14"]]];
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
