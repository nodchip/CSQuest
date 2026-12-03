import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {branchingAndRepositoryModels} from '../src/workshop-choose-a-branching-strategy-and-compare-centralized-and-distributed-work.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=branchingAndRepositoryModels;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["手元で編集はできても、正式な変更を保存するには中央につながる必要がある","手元に履歴と枝を持ち、オフラインでも新しい版を記録できる","双方の方式で、共有先と確認する版を決める"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["短い枝や本流で作業し、合格した変更を早く共有","該当版から保守し、必要に応じて本流にも伝える","混ぜると使えない部分や検査を共通で確認"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-choose-a-branching-strategy-and-compare-centralized-and-distributed-work';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-se-tools')?.available.includes(id)??false;
 assert.equal(visible(["workshop-prepare-a-recovery-plan-for-on-site-remote-hybrid-and-virtual-teams"]),false);
 assert.equal(visible(["workshop-reproduce-a-build-from-a-versioned-recipe-and-declared-inputs"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(branchingAndRepositoryModels).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-choose-a-branching-strategy-and-compare-centralized-and-distributed-work";
 const trials=[[[["link:closed","run"],"便が戻るまで新しい版を記録できない"],[["store:copies","run"],"新しい版が残った"],[["link:open","run"],"書き直した案内を受け取った"]],[[["run"],"橋の古い名前が残った"],[["target:published","run"],"橋の新しい名前を読めた"],[["share:both","run"],"橋の新しい名前が載った"]]];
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
