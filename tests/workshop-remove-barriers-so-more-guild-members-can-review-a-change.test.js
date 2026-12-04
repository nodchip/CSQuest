import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {includeDifferentPeopleInTeamReview} from '../src/workshop-remove-barriers-so-more-guild-members-can-review-a-change.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=includeDifferentPeopleInTeamReview;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["横に隠れた確認を見つけられない","二つの操作名が同じで区別できない","夕方に資料を読める。昼の会議では意見を出せない"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["自分で話せる方法と資料をそろえる","意見を試験条件へ反映し、反映できなかった理由も記録する","会議に参加した人数のほか、どんな条件が試されたかを調べる"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-remove-barriers-so-more-guild-members-can-review-a-change';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-se-teamwork')?.available.includes(id)??false;
 assert.equal(visible(["workshop-assign-roles-and-follow-a-team-plan-through-a-release-review"]),false);
 assert.equal(visible(["workshop-run-a-planning-meeting-and-revise-a-dependent-work-schedule"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(includeDifferentPeopleInTeamReview).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-remove-barriers-so-more-guild-members-can-review-a-change";
 const trials=[[[["run"],"この条件では新しい試し方を聞けなかった"],[["time:note","run"],"札を片手でめくる"],[["copy:named","run"],"二つの名前を聞き分ける"]],[[["run"],"三人分集まったことだけ分かる"],[["plan:examples","run"],"どの札をもう一度試せばよいか分かる"]]];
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
