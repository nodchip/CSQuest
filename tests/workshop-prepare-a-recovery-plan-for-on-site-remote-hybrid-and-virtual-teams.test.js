import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {teamModeRiskAndRecoveryPlan} from '../src/workshop-prepare-a-recovery-plan-for-on-site-remote-hybrid-and-virtual-teams.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=teamModeRiskAndRecoveryPlan;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[2]),["欠席者と一部の会場に入りづらい人に届かない","書いた決定、交代する時刻と質問先","同じ資料、声の順と返事"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["文字の参加者にも合図が届くか","別の人が進行と記録を続けられるか","誰が何を確認でき、何を未解決として残すか"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-prepare-a-recovery-plan-for-on-site-remote-hybrid-and-virtual-teams';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-se-teamwork')?.available.includes(id)??false;
 assert.equal(visible(["workshop-remove-barriers-so-more-guild-members-can-review-a-change"]),false);
 assert.equal(visible(["workshop-choose-how-to-communicate-with-a-sponsor-a-customer-and-users"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(teamModeRiskAndRecoveryPlan).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-prepare-a-recovery-plan-for-on-site-remote-hybrid-and-virtual-teams";
 const trials=[[[["run"],"部屋に戻った時には決まりが聞けない"],[["people:separate","run"],"次の当番まで引き継ぎが届かない"],[["people:mixed","run"],"遠くの水晶には部屋の会話が届かなかった"],[["people:virtual","run"],"水晶では身振りが文字に出ない"],[["record:text","run"],"札を開いて次の仕事を読めた"]],[[["run"],"ほかの係には次の話が分からない"],[["plan:helper","run"],"次の係が残った話から始められた"]]];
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
