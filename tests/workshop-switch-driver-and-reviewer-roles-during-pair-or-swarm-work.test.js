import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {pairAndSwarmWorkshopRoles} from '../src/workshop-switch-driver-and-reviewer-roles-during-pair-or-swarm-work.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=pairAndSwarmWorkshopRoles;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["いま変更する一つの条件と結果を示す","意図、端の条件、試験の不足を確認する","結果を共有し、役を交代できる"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[2]),["境界条件の試験を使う","試験条件を提案する","一度共有し、役割を順に担当する"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-switch-driver-and-reviewer-roles-during-pair-or-swarm-work';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-se-teamwork')?.available.includes(id)??false;
 assert.equal(visible(["workshop-send-an-urgent-update-and-keep-a-written-team-decision"]),false);
 assert.equal(visible(["workshop-resolve-a-route-design-conflict-without-attacking-colleagues"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(pairAndSwarmWorkshopRoles).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-switch-driver-and-reviewer-roles-during-pair-or-swarm-work";
 const trials=[[[["run"],"2つ。次の申し込みができる"],[["worker:mio","case:last","run"],"0つ。次の申し込みは断る"]],[[["run"],"空きは0のまま"],[["path:cancel","people:together","run"],"一つ空きが戻った"]]];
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
