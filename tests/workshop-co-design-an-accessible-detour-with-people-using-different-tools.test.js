import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {coDesignAccessibleDetourForCommunity} from '../src/workshop-co-design-an-accessible-detour-with-people-using-different-tools.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=coDesignAccessibleDetourForCommunity;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[2]),["閉鎖と次に向かう門を確認","いつ確認したかと旧版を除く手順","入口で止まらず次の道が分かる"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["どの場面の案内を直すべきか提案","文と図や操作の候補を一緒に作る","使った結果と、その後に優先する案を決める"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-co-design-an-accessible-detour-with-people-using-different-tools';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-hci-sep')?.available.includes(id)??false;
 assert.equal(visible(["workshop-integrate-traveler-feedback-and-testing-into-a-route-project"]),false);
 assert.equal(visible(["workshop-design-a-reservation-system-with-visible-ownership-and-community-impact"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(coDesignAccessibleDetourForCommunity).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-co-design-an-accessible-detour-with-people-using-different-tools";
 const trials=[[[["run"],"閉門の情報が聞こえない"],[["plan:reading","run"],"東門へ回ると読み上げで聞けた"],[["person:paper","run"],"昨日のものか分からない"],[["plan:shared","run"],"古い紙と交換できた"],[["person:hand","plan:drawing","run"],"荷物を持ったまま図を開けない"],[["plan:shared","run"],"片手で案内を開き、東門へ向かえた"]],[[["run"],"札ができてから初めて知らせた"],[["work:sketch","run"],"準備中に話せた"],[["work:again","run"],"優先する場所を選べた"]]];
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
