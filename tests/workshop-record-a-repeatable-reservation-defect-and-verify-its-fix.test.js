import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {trackAReproducibleReservationDefect} from '../src/workshop-record-a-repeatable-reservation-defect-and-verify-its-fix.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=trackAReproducibleReservationDefect;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["版A。以前の予約に時刻の欄がない","以前の予約を読めるはずだが、表示されない","新規は成功、旧記録で定期的に起こる。予約を確認できない"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["旧記録で同じ現象を確認","旧記録の扱いを直した。まだ別担当の試験前","旧保存と新規・満員の関連試験を通した"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-record-a-repeatable-reservation-defect-and-verify-its-fix';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-se-validation')?.available.includes(id)??false;
 assert.equal(visible(["workshop-separate-quick-local-precommit-checks-from-shared-postcommit-tests"]),false);
 assert.equal(visible(["workshop-choose-which-tests-to-run-immediately-without-losing-coverage-evidence"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(trackAReproducibleReservationDefect).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-record-a-repeatable-reservation-defect-and-verify-its-fix";
 const trials=[[[["run"],"受け付けた印を表示した"],[["card:old","run"],"札を読めず、印が出なかった"],[["desk:new","run"],"札に記録がない"],[["card:full","run"],"満員の印を出した"]],[[["run"],"どの机にどの札を渡すと印が出ないか"],[["phase:fixed","run"],"別の係の試しはこれから"],[["phase:verified","run"],"三枚を確認し、控えを渡せる"]]];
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
