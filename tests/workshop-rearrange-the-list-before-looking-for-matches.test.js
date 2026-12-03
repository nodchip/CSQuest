import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {instanceAndRepresentationTransform} from '../src/workshop-rearrange-the-list-before-looking-for-matches.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=instanceAndRepresentationTransform;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2]);
 assert.deepEqual(trials.simplify.run([trials.simplify.answer].flat()).plot.rows.map(r=>r[2]),["10対","並んだ4対","整列の時間も費用に入れる"]);
 assert.deepEqual(trials.heap.run([trials.heap.answer].flat()).plot.rows.map(r=>r[2]),["一つずつ調べる","根を読めば最小値","交換して条件を戻す"]);
 assert.deepEqual(trials.distinguish.run([trials.distinguish.answer].flat()).plot.rows.map(r=>r[2]),["札と番号の関係","もとの要素と取り出す順位","何のための変換か"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-rearrange-the-list-before-looking-for-matches';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='choose-a-strategy-that-fits-the-problem')?.available.includes(id)??false;
 assert.equal(visible(["workshop-sort-two-small-piles-before-joining-the-whole-row"]),false);
 assert.equal(visible(["workshop-check-whether-the-first-best-choice-stays-best"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(instanceAndRepresentationTransform).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-rearrange-the-list-before-looking-for-matches";
 const trials=[[[["run"],"照合した組 10"],[["method:organized","run"],"札の順 2、3、3、7、9"],[["method:wrong","run"],"同じ番号 見つからなかった"]],[[["run"],"最も小さい数と照合 違う"],[["method:shelf","run"],"いちばん上にある数 2"],[["add:one","run"],"いちばん上にある数 1"]],[[["run"],"すべての仕事 5"],[["method:shelf","run"],"一回読む仕事 1"],[["asks:6","run"],"一回読む仕事 1"],[["method:row","run"],"すべての仕事 30"]]];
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
