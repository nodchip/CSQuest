import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {cryptographyThreeViews} from '../src/workshop-choose-a-published-cryptographic-design-and-manage-the-secret-key.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=cryptographyThreeViews;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["どんな前提や問題の難しさに依存するか","入力・鍵・処理の手順と必要な計算量","誰の鍵か、どこに置くか、どの目的で使うか"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["独立した人が検討でき、使う条件と試験例がある","根拠と実装を調べた記録はない","変更でき、必要な相手だけが使う"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-choose-a-published-cryptographic-design-and-manage-the-secret-key';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-sec-crypto')?.available.includes(id)??false;
 assert.equal(visible(["workshop-compare-a-clang-static-finding-and-three-dynamic-observations"]),false);
 assert.equal(visible(["workshop-verify-that-optimized-code-keeps-the-checked-shelf-contract"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(cryptographyThreeViews).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-choose-a-published-cryptographic-design-and-manage-the-secret-key";
 const trials=[[[["run"],"どれだけ手間がかかるか"],[["record:instructions","run"],"どの札と鍵を渡すか"],[["record:people","run"],"誰が何の鍵を持ち"]],[[["run"],"鍵を使う係だけ"],[["design:secret","run"],"別の係の記録がない"],[["design:public","key:notice","run"],"広場の人にも見える"]]];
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
