import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {safeRustShelfRewrite} from '../src/workshop-preserve-a-shelf-check-while-choosing-safe-rust-operations.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=safeRustShelfRewrite;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["符号付きから位置の型へ、変換が成功した場合だけ進む","スライスの get で、位置に値がなければ None を返す","０や在庫より多い量は断り、残りは checked_sub で計算"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["９→４で成功","２→０で成功","拒否"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-preserve-a-shelf-check-while-choosing-safe-rust-operations';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-sec-coding')?.available.includes(id)??false;
 assert.equal(visible(["workshop-display-a-harbor-notice-as-text-and-limit-where-links-can-lead"]),false);
 assert.equal(visible(["workshop-validate-a-reservation-number-before-saving-and-normalize-only-the-right-field"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(safeRustShelfRewrite).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-preserve-a-shelf-check-while-choosing-safe-rust-operations";
 const trials=[[[["index:one","amount:five","run"],"渡した後に残る数 4個"],[["index:two","amount:two","run"],"渡した後に残る数 0個"],[["index:minus","amount:one","run"],"その番号の棚はない"],[["index:three","run"],"その番号の棚はない"],[["index:zero","amount:none","run"],"渡さず、もとの棚のまま"],[["amount:five","run"],"渡さず、もとの棚のまま"]],[[["run"],"品を渡せるか、次の確認が必要"],[["test:amount","run"],"品の数をどこで読むか決められない"],[["test:both","run"],"品を出す前に断る"]]];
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
