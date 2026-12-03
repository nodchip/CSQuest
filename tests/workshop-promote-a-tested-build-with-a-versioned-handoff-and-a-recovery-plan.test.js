import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {releaseManagementForConstructedSoftware} from '../src/workshop-promote-a-tested-build-with-a-versioned-handoff-and-a-recovery-plan.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=releaseManagementForConstructedSoftware;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[2]),["動かした設定と既存のデータを確認","旧形式を使う記録の検査と、失敗から戻す手段","確認した同じ成果を渡す"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["どの人がどの版を使うかと観測","失敗の基準、権限、連絡と代替の用件","成果だけでなく形式やデータが対応するか"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-promote-a-tested-build-with-a-versioned-handoff-and-a-recovery-plan';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-se-construction')?.available.includes(id)??false;
 assert.equal(visible(["workshop-inspect-generated-documentation-and-apply-a-small-project-style-guide"]),false);
 assert.equal(visible(["workshop-trace-and-implement-a-change-with-existing-exports-and-saved-records"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(releaseManagementForConstructedSoftware).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-promote-a-tested-build-with-a-versioned-handoff-and-a-recovery-plan";
 const trials=[[[["run"],"前の記録で使える"],[["release:candidate","run"],"旧い記録を移した結果がまだない"],[["release:checked","run"],"この机の印と一致"]],[[["run"],"案内をまた出せる"],[["stored:b","run"],"机を戻しても帳面が開かない"],[["option:both","run"],"最初の控え以降に受けた用件"]]];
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
