import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {facilitateTeamDesignConflictResolution} from '../src/workshop-resolve-a-route-design-conflict-without-attacking-colleagues.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=facilitateTeamDesignConflictResolution;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[2]),["短い時間で編集し共有したい","通信がない地点で困る人がいる","古い道案内を見て遠回りをした人がいた"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["相手の案を言い直して、理由と共通の目的を確かめる","通信がない場所で案内できるか、更新担当の時間は許容範囲かを試す","担当、次の試験、見直す期限、残った意見を記録する"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-resolve-a-route-design-conflict-without-attacking-colleagues';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-se-teamwork')?.available.includes(id)??false;
 assert.equal(visible(["workshop-compare-two-recent-documented-cases-of-exclusion-in-design"]),false);
 assert.equal(visible(["workshop-send-an-urgent-update-and-keep-a-written-team-decision"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(facilitateTeamDesignConflictResolution).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-resolve-a-route-design-conflict-without-attacking-colleagues";
 const trials=[[[["run"],"いま通れる道を読める"],[["place:pass","run"],"最後に確かめた時刻も分からない"],[["plan:paper","place:market","run"],"峠の係が歩いて紙を替えるまで掛かる"],[["plan:both","run"],"いま通れる道を読める"],[["place:pass","run"],"最後に確かめた時刻と通れる道を読める"]],[[["card:meeting","run"],"作り始められるが"],[["card:trial","run"],"次の当番に渡せる"]]];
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
