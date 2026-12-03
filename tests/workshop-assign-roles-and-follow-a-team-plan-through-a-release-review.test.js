import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {teamRolesAndReleasePlan} from '../src/workshop-assign-roles-and-follow-a-team-plan-through-a-release-review.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=teamRolesAndReleasePlan;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[2]),["使う人に必要な場面と条件","変更内容と通常・境界の動作","どの版を公開し、困ったときにどうするか"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[2]),["作業の担当、知らせを受け取る人、試験が終わった条件","報告した人を責めず、担当と再試験を確認","別の人を育てる、待ち時間と作業量を見直す"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-assign-roles-and-follow-a-team-plan-through-a-release-review';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-se-teamwork')?.available.includes(id)??false;
 assert.equal(visible(["workshop-review-a-reservation-change-with-an-inventory-boundary-test"]),false);
 assert.equal(visible(["workshop-merge-two-gate-reports-and-verify-the-common-base"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(teamRolesAndReleasePlan).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-assign-roles-and-follow-a-team-plan-through-a-release-review";
 const trials=[[[["run"],"どの台に戻すかを工房へ聞く"],[["people:check","handoff:note","run"],"広場の係は前の台へ戻す手順を読める"]],[[["run"],"空きがないのに札が出た"],[["plan:repair","run"],"空きがないので札は出ない"]]];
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
