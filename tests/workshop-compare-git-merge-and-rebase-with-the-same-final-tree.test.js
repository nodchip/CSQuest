import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {compareMergeAndRebaseHistory} from '../src/workshop-compare-git-merge-and-rebase-with-the-same-final-tree.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=compareMergeAndRebaseHistory;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[2]),["両方の先端を親として、別の統合の記録を作る","作業側の変更を本流の上で適用し直し、新しいコミットになる","この例では二つの成果物のツリーは同じ"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["本流の新しい変更の上に適用し直し、試験して共有","既存の記録を残す統合方法を選び、方針を相談","どちらの方法でも衝突が起きれば、内容を確認して試す"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-compare-git-merge-and-rebase-with-the-same-final-tree';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-se-tools')?.available.includes(id)??false;
 assert.equal(visible(["workshop-reproduce-a-build-from-a-versioned-recipe-and-declared-inputs"]),false);
 assert.equal(visible(["workshop-choose-a-branching-strategy-and-compare-centralized-and-distributed-work"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(compareMergeAndRebaseHistory).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-compare-git-merge-and-rebase-with-the-same-final-tree";
 const trials=[[[["run"],"2枚。時刻を直した札と道を直した札"],[["method:rewrite","run"],"1枚。時刻を直した札"]],[[["status:shared","run"],"以前の札と書き直した札が別になり"],[["status:own","run"],"手元で比べてから渡せる"],[["status:shared","method:join","run"],"峠の控えが新しい案内につながった"]]];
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
