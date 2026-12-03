import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {elicitFerryRequirementsFromSources} from '../src/workshop-collect-ferry-requirements-from-travelers-staff-and-maintainers.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=elicitFerryRequirementsFromSources;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[2]),["旅人への面接、その場での案内の確認","仕事の観察、例外の聞き取り","必要な範囲の集計記録と担当への確認"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[2]),["回答した人と答えにくい人の違い","言い方や相手の選び方の影響","観察だけでは意図や条件が分からない場合"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-collect-ferry-requirements-from-travelers-staff-and-maintainers';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-se-requirements')?.available.includes(id)??false;
 assert.equal(visible(["workshop-compare-when-to-use-a-user-story-or-a-detailed-use-case"]),false);
 assert.equal(visible(["workshop-check-whether-reservation-requirements-are-consistent-and-testable"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(elicitFerryRequirementsFromSources).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-collect-ferry-requirements-from-travelers-staff-and-maintainers";
 const trials=[[[["run"],"どこに座れるか聞きたい"],[["person:clerk","run"],"桟橋に並ぶ人がいる"],[["person:keeper","run"],"台帳を直す人が決まっていない"]],[[["run"],"何人が答えたか分かる"],[["method:talk","run"],"どうして桟橋に並んだか本人に聞けた"],[["method:see","run"],"人の後ろに隠れる時刻が分かった"]]];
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
