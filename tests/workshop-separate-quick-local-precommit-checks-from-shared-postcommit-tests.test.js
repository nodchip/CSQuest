import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {compareChecksBeforeAndAfterCommit} from '../src/workshop-separate-quick-local-precommit-checks-from-shared-postcommit-tests.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=compareChecksBeforeAndAfterCommit;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[2]),["すぐ結果が分かるが、手元の状態に依存","時間がかかる場合。何の版か明確にできる","共有の状態が進んだ場合は次の結果を見る"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["組み合わせた変更、環境、成果の版を確認","同じ失敗を再現し、関連する短い試験と統合を通す","未確認として扱う"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-separate-quick-local-precommit-checks-from-shared-postcommit-tests';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-se-validation')?.available.includes(id)??false;
 assert.equal(visible(["workshop-review-a-route-change-together-using-an-observable-regression"]),false);
 assert.equal(visible(["workshop-automate-checks-for-a-small-project-and-report-which-stage-failed"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(compareChecksBeforeAndAfterCommit).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-separate-quick-local-precommit-checks-from-shared-postcommit-tests";
 const trials=[[[["run"],"残席を減らす短い試し"],[["where:shared","run"],"帳面との受け渡し"]],[[["run"],"工房での動きは未確認"],[["result:fail","run"],"合わせた版と帳面を確かめ"],[["result:fixed","run"],"短い試しと組み合わせた試しを確認した"]]];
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
