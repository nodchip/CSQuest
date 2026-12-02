import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {trustQuorumsAndWork} from '../src/workshop-compare-confirmations-when-replies-may-disagree.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=trustQuorumsAndWork;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,2]);
 assert.deepEqual(trials.fault.run([trials.fault.answer].flat()).plot.rows.map(r=>r[1]),["返事をしない","同じルールの投票で、甲にも乙にも賛成と記す","同じ投票には一つの値しか選ばない"]);
 assert.deepEqual(trials.quorum.run([trials.quorum.answer].flat()).plot.rows.map(r=>r[1]),["A・B・C","B・C・D","B・Cの2か所"]);
 assert.deepEqual(trials.work.run([trials.work.answer].flat()).plot.rows.map(r=>r[2]),["ラウンドや再開の規則","分岐、仕事量の偏り、計算の費用"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-compare-confirmations-when-replies-may-disagree';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='communicate-between-workshops-and-devices')?.available.includes(id)??false;
 assert.equal(visible(["workshop-agree-on-the-entry-after-one-council-room-goes-quiet"]),false);
 assert.equal(visible(["workshop-choose-what-to-tell-each-village-when-the-bridge-is-cut"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(trustQuorumsAndWork).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-compare-confirmations-when-replies-may-disagree";
 const trials=[[[["silent","inspect","run"],"丙の返事はない"],[["conflict","inspect","run"],"丙の印が両方の案にある"]],[[["read","run"],"二組に重なるのは乙と丙"],[["verify","run"],"第二案に残った印は二つ"]],[[["inspect","run"],"積んだ仕事はどちらも4"],[["work","inspect","run"],"積んだ仕事は西6、東4"]]];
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
