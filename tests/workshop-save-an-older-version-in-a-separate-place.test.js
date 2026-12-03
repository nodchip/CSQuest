import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopSaveAnOlderVersionInASeparatePlaceTrials} from '../src/workshop-save-an-older-version-in-a-separate-place.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopSaveAnOlderVersionInASeparatePlaceTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0,1,2]);
 assert.deepEqual(trials.layout.run([trials.layout.answer].flat()).plot.rows.map(r=>r[2]),["26刻","4刻"]);
 assert.deepEqual(trials.structures.run([trials.structures.answer].flat()).plot.rows.map(r=>r[0]),["探索の索引","範囲を表すエクステントの表","書込みで複製するスナップショット"]);
 assert.deepEqual(trials.backup.run([trials.backup.answer].flat()).plot.rows.map(r=>r[1]),["8","4","ok"]);
 assert.deepEqual(trials.requirements.run([trials.requirements.answer].flat()).plot.rows.map(r=>r[0]),["同じ装置から以前の版に戻す","書庫の装置が壊れても記録を戻す","小さい記録を頻繁に更新する"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-save-an-older-version-in-a-separate-place';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='make-the-archive-reliable')?.available.includes(id)??false;
 assert.equal(visible(["workshop-follow-a-name-to-the-right-ledger"]),false);
 assert.equal(visible(["workshop-open-different-shelves-through-one-place"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopSaveAnOlderVersionInASeparatePlaceTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-save-an-older-version-in-a-separate-place";
 const trials=[[[["run"],"調べ終わるまで 7刻"],[["layout:scattered","run"],"調べ終わるまで 26刻"],[["device:flash","run"],"調べ終わるまで 4刻"],[["layout:compact","run"],"調べ終わるまで 4刻"]],[[["run"],"台帳の印 若葉"],[["task:blocks","run"],"台帳の棚 2番、3番"],[["task:version","run"],"前の台帳 4"]],[[["save","run"],"写しの数 4"],[["update","recover","run"],"読み直した写し 4"]],[[["run"],"読み戻せた数 4"],[["fault:store","run"],"読み戻せた数 読めない"],[["plan:elsewhere","run"],"読み戻せた数 4"]]];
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
